import { Platform } from 'react-native';

import { isRunningInExpoGo } from 'expo';

import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

const useCustomChannel =
  Platform.OS === 'android' &&
  !isRunningInExpoGo();

export const REMINDER_SECONDS = 10;

export const PERMISSION_ERROR =
  'Allow notifications in your device settings to set reminders.';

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

  const {
    latitude,
    longitude,
    accuracy,
  } = location.coords;

  return {
    latitude,
    longitude,
    accuracy,
  };
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  if (useCustomChannel) {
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

  const current =
    await Notifications.getPermissionsAsync();

  if (current.granted) {
    return true;
  }

  if (!current.canAskAgain) {
    return false;
  }

  const requested =
    await Notifications.requestPermissionsAsync();

  return requested.granted;
}

export async function scheduleReminder(
  subject: string,
  room: string,
  reminderId?: string,
): Promise<string> {
  if (Platform.OS === 'web') {
    throw new Error(
      'Session reminders require a mobile device.',
    );
  }

  const granted =
    await requestNotificationPermission();

  if (!granted) {
    throw new Error(PERMISSION_ERROR);
  }

  return Notifications.scheduleNotificationAsync({
    ...(reminderId
      ? { identifier: reminderId }
      : {}),

    content: {
      title: 'TutorHub Reminder',
      body: subject + ' · ' + room,
      sound: 'default',
    },

    trigger: {
      type: Notifications
        .SchedulableTriggerInputTypes
        .TIME_INTERVAL,

      seconds: REMINDER_SECONDS,
      repeats: false,

      ...(useCustomChannel
        ? { channelId: 'reminders' }
        : {}),
    },
  });
}

export async function cancelReminder(
  notificationId: string,
): Promise<void> {
  if (Platform.OS === 'web') {
    throw new Error(
      'Session reminders require a mobile device.',
    );
  }

  await Notifications
    .cancelScheduledNotificationAsync(
      notificationId,
    );
}