import {
  useCallback,
  useRef,
  useLayoutEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Platform,
  AppState,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useFocusEffect } from '@react-navigation/native';

import * as Notifications from 'expo-notifications';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';

import { colors } from '@/theme/colors';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';

import {
  getCurrentLocation,
  scheduleReminder,
  REMINDER_SECONDS,
  PERMISSION_ERROR,
  cancelReminder,
} from '@/services/device';

import {
  distanceM,
  canCheckIn,
  CHECK_IN_RADIUS_M,
} from '@/utils/distance';

import {
  useCheckInBooking,
  useCancelBooking,
} from '@/hooks/useBookSession';

import StatusView from '@/components/StatusView';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

export default function SessionDetailsScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const {
    sessions,
    loading,
    error,
    retry,
  } = useSessions();

  const {
    getBookingBySessionId,
    loading: bookingsLoading,
    error: bookingsError,
    retry: retryBookings,
  } = useBookings();

  const cancelBooking = useCancelBooking();

  const checkIn = useCheckInBooking();

  const [showConfirmation, setShowConfirmation] =
    useState(false);

  const [actionError, setActionError] =
    useState('');

  const [busy, setBusy] = useState<
    'gps' | 'reminder' | 'cancel' | null
  >(null);

  const [notice, setNotice] =
    useState('');

  const [scheduled, setScheduled] =
    useState(false);

  const locked = useRef(false);

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  const booking =
    getBookingBySessionId(sessionId);

  const disabled = busy !== null;

  const reminderId = booking
    ? 'tutorhub-booking-' + booking.id
    : null;

  useFocusEffect(
    useCallback(() => {
      setScheduled(false);

      if (!reminderId || Platform.OS === 'web') {
        return;
      }

      let active = true;
      let revision = 0;

      async function sync() {
        const current = ++revision;

        try {
          const pending =
            await Notifications
              .getAllScheduledNotificationsAsync();

          if (
            active &&
            current === revision &&
            !locked.current
          ) {
            setScheduled(
              pending.some(
                (item) =>
                  item.identifier === reminderId,
              ),
            );
          }
        } catch {
          // Check again when the reminder button is pressed.
        }
      }

      void sync();

      const lifecycle =
        AppState.addEventListener(
          'change',
          (state) => {
            if (state === 'active') {
              void sync();
            }
          },
        );

      const received =
        Notifications.addNotificationReceivedListener(
          (event) => {
            if (
              event.request.identifier === reminderId
            ) {
              revision++;

              setScheduled(false);
              setNotice('');
            }
          },
        );

      return () => {
        active = false;

        lifecycle.remove();
        received.remove();
      };
    }, [reminderId]),
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      title:
        session?.subject ?? 'Session Details',
    });
  }, [navigation, session?.subject]);

  async function runAction(
    action: 'gps' | 'reminder' | 'cancel',
  ) {
    if (
      !booking ||
      !session ||
      !reminderId ||
      locked.current
    ) {
      return;
    }

    locked.current = true;

    setBusy(action);
    setActionError('');
    setNotice('');

    let failure =
      'Unable to cancel this booking. Please try again.';

    try {
      if (action === 'gps') {
        if (booking.checked_in) {
          return;
        }

        failure =
          'Unable to get your location. Enable GPS and allow location access.';

        const { latitude, longitude } =
          await getCurrentLocation();

        const { lat, lng } = session;

        if (
          ![latitude, longitude, lat, lng].every(
            Number.isFinite,
          ) ||
          Math.abs(latitude) > 90 ||
          Math.abs(lat) > 90 ||
          Math.abs(longitude) > 180 ||
          Math.abs(lng) > 180
        ) {
          setActionError(
            'Location data is unavailable. Check the room coordinates.',
          );

          return;
        }

        const meters = distanceM(
          latitude,
          longitude,
          lat,
          lng,
        );

        if (!canCheckIn(meters)) {
          setActionError(
            'Check-in denied. You are ' +
              Math.ceil(meters) +
              ' m from the room. Move within ' +
              CHECK_IN_RADIUS_M +
              ' m and try again.',
          );

          return;
        }

        failure =
          'Unable to save your check-in. Check your connection and retry.';

        await checkIn.mutateAsync(
          booking.id,
        );

        setNotice(
          'Checked in successfully.',
        );

        return;
      }

      if (action === 'reminder') {
        if (Platform.OS === 'web') {
          setActionError(
            'Open TutorHub on your phone to set a reminder.',
          );

          return;
        }

        failure =
          'Unable to update the reminder. Check your notification settings.';

        const pending =
          await Notifications
            .getAllScheduledNotificationsAsync();

        if (
          pending.some(
            (item) =>
              item.identifier === reminderId,
          )
        ) {
          await cancelReminder(reminderId);

          setScheduled(false);

          setNotice(
            'Reminder cancelled.',
          );

          return;
        }

        setScheduled(false);

        await scheduleReminder(
          session.subject,
          session.room,
          reminderId,
        );

        setScheduled(true);

        setNotice(
          'Reminder set for ' +
            REMINDER_SECONDS +
            ' seconds from now.',
        );

        return;
      }

      await cancelBooking.mutateAsync(
        booking.id,
      );

      if (Platform.OS !== 'web') {
        failure =
          'Booking cancelled, but the local reminder could not be cleared.';

        await cancelReminder(reminderId);

        setScheduled(false);
      }
    } catch (err) {
      if (__DEV__) {
        console.warn(
          'Device action failed',
          action,
          err,
        );
      }

      const message =
        err instanceof Error
          ? err.message
          : '';

      if (
        action === 'reminder' &&
        message === PERMISSION_ERROR
      ) {
        setActionError(PERMISSION_ERROR);
        return;
      }

      const locationMessages = [
        'Location permission is required to check in.',
        'Enable location access in your device settings.',
        'Please turn on your device location services.',
      ];

      setActionError(
        action === 'gps' &&
          locationMessages.includes(message)
          ? message
          : failure,
      );
    } finally {
      locked.current = false;

      setBusy(null);
      setShowConfirmation(false);
    }
  }

  async function handleRetry() {
    await Promise.all([
      retry(),
      retryBookings(),
    ]);
  }

  if (loading || bookingsLoading) {
    return (
      <View style={styles.container}>
        <StatusView
          type="loading"
          message="Loading session details..."
        />
      </View>
    );
  }

  if (error || bookingsError) {
    return (
      <View style={styles.container}>
        <StatusView
          type="error"
          message={
            error ||
            bookingsError ||
            'Unable to load session details.'
          }
          onRetry={handleRetry}
        />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.container}>
        <StatusView
          type="empty"
          message="Session not found."
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerCard}>
        <View
          style={[
            styles.circle,
            {
              backgroundColor: session.color,
            },
          ]}
        >
          <Text style={styles.initial}>
            {session.subject.charAt(0)}
          </Text>
        </View>

        <Text style={styles.subject}>
          {session.subject}
        </Text>

        <Text style={styles.category}>
          {session.category}
        </Text>

        {booking && (
          <View style={styles.bookedBadge}>
            <Ionicons
              name="checkmark-circle"
              size={16}
              color="#16A34A"
            />

            <Text style={styles.bookedText}>
              {booking.checked_in
                ? 'Checked in'
                : 'Booked'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Ionicons
            name="person-outline"
            size={22}
            color={colors.primary}
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>
              Tutor
            </Text>

            <Text style={styles.value}>
              {session.tutor}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons
            name="calendar-outline"
            size={22}
            color={colors.primary}
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>
              Schedule
            </Text>

            <Text style={styles.value}>
              {session.day} · {session.start_time}
              {' - '}
              {session.end_time}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons
            name="location-outline"
            size={22}
            color={colors.primary}
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>
              Room
            </Text>

            <Text style={styles.value}>
              {session.room}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons
            name="people-outline"
            size={22}
            color={colors.primary}
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>
              Available Seats
            </Text>

            <Text style={styles.value}>
              {session.seats}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.descriptionCard}>
        <Text style={styles.sectionTitle}>
          Description
        </Text>

        <Text style={styles.description}>
          {session.description}
        </Text>
      </View>

      {booking && (
        <View style={styles.descriptionCard}>
          <Text style={styles.sectionTitle}>
            Booking Information
          </Text>

          <Text style={styles.label}>
            Student ID
          </Text>

          <Text style={styles.value}>
            {booking.student_id}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.label}>
            Topic
          </Text>

          <Text style={styles.description}>
            {booking.topic}
          </Text>
        </View>
      )}

      {booking && !showConfirmation && (
        <>
          {!booking.checked_in && (
            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              onPress={() => runAction('gps')}
              style={({ pressed }) => [
                styles.bookButton,
                pressed && styles.pressed,
                disabled && styles.disabled,
              ]}
            >
              {busy === 'gps' ? (
                <ActivityIndicator
                  color={colors.white}
                />
              ) : (
                <Ionicons
                  name="location-outline"
                  size={20}
                  color={colors.white}
                />
              )}

              <Text style={styles.buttonText}>
                {busy === 'gps'
                  ? 'Checking location...'
                  : 'Check In'}
              </Text>
            </Pressable>
          )}

          <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={() =>
              runAction('reminder')
            }
            style={({ pressed }) => [
              styles.bookButton,
              styles.reminderButton,
              pressed && styles.pressed,
              disabled && styles.disabled,
            ]}
          >
            {busy === 'reminder' ? (
              <ActivityIndicator
                color={colors.primary}
              />
            ) : (
              <Ionicons
                name={
                  scheduled
                    ? 'notifications-off-outline'
                    : 'notifications-outline'
                }
                size={20}
                color={colors.primary}
              />
            )}

            <Text
              style={[
                styles.buttonText,
                {
                  color: colors.primary,
                },
              ]}
            >
              {scheduled
                ? 'Cancel Reminder'
                : 'Remind Me'}
            </Text>
          </Pressable>
        </>
      )}

      {!!notice && !!booking && (
        <View style={styles.successContainer}>
          <Text
            accessibilityLiveRegion="polite"
            style={styles.successText}
          >
            {notice}
          </Text>
        </View>
      )}

      {!!actionError && (
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={20}
            color="#DC2626"
          />

          <Text style={styles.errorText}>
            {actionError}
          </Text>
        </View>
      )}

      {cancelBooking.isSuccess &&
        !booking &&
        !actionError &&
        !disabled && (
          <View style={styles.successContainer}>
            <Ionicons
              name="checkmark-circle-outline"
              size={20}
              color="#16A34A"
            />

            <Text style={styles.successText}>
              Booking cancelled successfully.
            </Text>
          </View>
        )}

      {!booking ? (
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          style={({ pressed }) => [
            styles.bookButton,
            pressed && styles.pressed,
          ]}
          onPress={() => {
            setNotice('');
            cancelBooking.reset();
            setActionError('');
            setShowConfirmation(false);

            navigation.navigate('BookSession', {
              sessionId: session.id,
            });
          }}
        >
          <Ionicons
            name="calendar-outline"
            size={20}
            color={colors.white}
          />

          <Text style={styles.buttonText}>
            Book Session
          </Text>
        </Pressable>
      ) : !showConfirmation ? (
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          style={({ pressed }) => [
            styles.cancelButton,
            pressed && styles.pressed,
            disabled && styles.disabled,
          ]}
          onPress={() => {
            setActionError('');
            setNotice('');
            setShowConfirmation(true);
          }}
        >
          <Ionicons
            name="close-circle-outline"
            size={22}
            color="#DC2626"
          />

          <Text style={styles.cancelText}>
            Cancel Booking
          </Text>
        </Pressable>
      ) : (
        <View style={styles.confirmCard}>
          <Text style={styles.sectionTitle}>
            Cancel Booking
          </Text>

          <Text style={styles.description}>
            Are you sure you want to cancel your
            booking for {session.subject}?
          </Text>

          <View style={styles.buttonRow}>
            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              style={({ pressed }) => [
                styles.keepButton,
                pressed && styles.pressed,
                disabled && styles.disabled,
              ]}
              onPress={() =>
                setShowConfirmation(false)
              }
            >
              <Text style={styles.keepText}>
                Keep Booking
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              accessibilityState={{
                disabled: disabled,
                busy: disabled,
              }}
              style={({ pressed }) => [
                styles.confirmButton,
                pressed && styles.pressed,
                disabled && styles.disabled,
              ]}
              onPress={() =>
                runAction('cancel')
              }
            >
              {disabled ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Text style={styles.confirmText}>
                  Yes, Cancel
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 16,
    paddingBottom: 32,
  },

  headerCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  circle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  initial: {
    color: colors.white,
    fontSize: 34,
    fontWeight: '700',
  },

  subject: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },

  category: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 6,
  },

  bookedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
    gap: 5,
  },

  bookedText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#16A34A',
  },

  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },

  infoContent: {
    flex: 1,
    marginLeft: 14,
  },

  label: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },

  divider: {
    height: 1,
    backgroundColor: '#E2E4EA',
    marginVertical: 6,
  },

  descriptionCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 10,
  },

  description: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
  },

  bookButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },

  reminderButton: {
    backgroundColor: '#E8E7F5',
    marginTop: 12,
  },

  cancelButton: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  cancelText: {
    color: '#DC2626',
    fontSize: 16,
    fontWeight: '700',
  },

  confirmCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },

  keepButton: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  keepText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },

  confirmButton: {
    flex: 1,
    backgroundColor: '#DC2626',
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  confirmText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    gap: 8,
  },

  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#DC2626',
  },

  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    gap: 8,
  },

  successText: {
    flex: 1,
    fontSize: 13,
    color: '#16A34A',
  },

  pressed: {
    opacity: 0.8,
  },

  disabled: {
    opacity: 0.6,
  },
});