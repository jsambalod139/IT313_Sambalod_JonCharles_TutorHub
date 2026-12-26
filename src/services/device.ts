import { Platform } from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function pickProfileImage(): Promise<
  string | null
> {
  const result =
    await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

  if (result.canceled) {
    return null;
  }

  return result.assets[0]?.uri ?? null;
}

export async function takeProfilePhoto(): Promise<
  string | null
> {
  if (Platform.OS !== 'web') {
    const permission =
      await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      throw new Error(
        permission.canAskAgain
          ? 'Camera permission is required.'
          : 'Enable camera access in your device settings.',
      );
    }
  }

  const result =
    await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

  if (result.canceled) {
    return null;
  }

  return result.assets[0]?.uri ?? null;
}

export async function getCurrentLocation(): Promise<{
  latitude: number;
  longitude: number;
  accuracy: number | null;
}> {
  const permission =
    await Location.requestForegroundPermissionsAsync();

  if (!permission.granted) {
    throw new Error(
      permission.canAskAgain
        ? 'Location permission is required to check in.'
        : 'Enable location access in your device settings.',
    );
  }

  const enabled =
    await Location.hasServicesEnabledAsync();

  if (!enabled) {
    throw new Error(
      'Please turn on your device location services.',
    );
  }

  const location =
    await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    accuracy: location.coords.accuracy,
  };
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(
      'reminders',
      {
        name: 'Session Reminders',
        importance:
          Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#1B1464',
        sound: 'default',
      },
    );
  }

  const existingPermission =
    await Notifications.getPermissionsAsync();

  if (existingPermission.granted) {
    return true;
  }

  if (!existingPermission.canAskAgain) {
    return false;
  }

  const permission =
    await Notifications.requestPermissionsAsync();

  return permission.granted;
}

export async function scheduleReminder(
  subject: string,
  room: string,
): Promise<string> {
  if (Platform.OS === 'web') {
    throw new Error(
      'Session reminders require a mobile device.',
    );
  }

  const granted =
    await requestNotificationPermission();

  if (!granted) {
    throw new Error(
      'Notification permission is required for reminders.',
    );
  }

  const notificationId =
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'TutorHub Reminder',
        body: `Your ${subject} tutoring session is at ${room}.`,
        sound: 'default',
      },

      trigger: {
        type: Notifications
          .SchedulableTriggerInputTypes
          .TIME_INTERVAL,
        seconds: 10,
        repeats: false,
        channelId: 'reminders',
      },
    });

  return notificationId;
}

export async function cancelReminder(
  notificationId: string,
): Promise<void> {
  if (Platform.OS === 'web') {
    throw new Error(
      'Session reminders require a mobile device.',
    );
  }

  await Notifications.cancelScheduledNotificationAsync(
    notificationId,
  );
}