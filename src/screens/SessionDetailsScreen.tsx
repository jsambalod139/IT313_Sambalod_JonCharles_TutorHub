import {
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
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';

import { colors } from '@/theme/colors';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useCancelBooking } from '@/hooks/useBookSession';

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

  const [showConfirmation, setShowConfirmation] =
    useState(false);

  const [cancelError, setCancelError] =
    useState('');

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  const booking =
    getBookingBySessionId(sessionId);

  const cancelling = cancelBooking.isPending;

  useLayoutEffect(() => {
    navigation.setOptions({
      title: session?.subject ?? 'Session Details',
    });
  }, [navigation, session?.subject]);

  async function handleCancelBooking() {
    if (!booking || cancelling) {
      return;
    }

    try {
      setCancelError('');

      await cancelBooking.mutateAsync(
        booking.id,
      );

      setShowConfirmation(false);
    } catch {
      setCancelError(
        'Unable to cancel booking. Please try again.',
      );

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
            { backgroundColor: session.color },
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

      {!!cancelError && booking && (
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={20}
            color="#DC2626"
          />

          <Text style={styles.errorText}>
            {cancelError}
          </Text>
        </View>
      )}

      {cancelBooking.isSuccess && !booking && (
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
          style={({ pressed }) => [
            styles.bookButton,
            pressed && styles.pressed,
          ]}
          onPress={() => {
            cancelBooking.reset();
            setCancelError('');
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
          disabled={cancelling}
          style={({ pressed }) => [
            styles.cancelButton,
            pressed && styles.pressed,
            cancelling && styles.disabled,
          ]}
          onPress={() => {
            setCancelError('');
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
              disabled={cancelling}
              style={({ pressed }) => [
                styles.keepButton,
                pressed && styles.pressed,
                cancelling && styles.disabled,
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
              disabled={cancelling}
              accessibilityState={{
                disabled: cancelling,
                busy: cancelling,
              }}
              style={({ pressed }) => [
                styles.confirmButton,
                pressed && styles.pressed,
                cancelling && styles.disabled,
              ]}
              onPress={handleCancelBooking}
            >
              {cancelling ? (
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