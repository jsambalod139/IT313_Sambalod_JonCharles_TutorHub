import { useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
} from 'react-native';

import { useHeaderHeight } from '@react-navigation/elements';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';

import FormField from '@/components/FormField';
import PrimaryButton from '@/components/PrimaryButton';
import StatusView from '@/components/StatusView';

import { colors } from '@/theme/colors';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useBookSession } from '@/hooks/useBookSession';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'BookSession'
>;

export default function BookSessionScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const headerHeight = useHeaderHeight();

  const {
    sessions,
    loading,
    error,
    retry,
  } = useSessions();

  const {
    isBooked,
    loading: bookingsLoading,
    error: bookingsError,
    retry: retryBookings,
  } = useBookings();

  const bookSession = useBookSession();

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  const [studentId, setStudentId] =
    useState('');

  const [topic, setTopic] =
    useState('');

  const [studentIdError, setStudentIdError] =
    useState('');

  const [topicError, setTopicError] =
    useState('');

  const [bookingError, setBookingError] =
    useState('');

  const alreadyBooked = isBooked(sessionId);

  const submitting = bookSession.isPending;

  async function handleSubmit() {
    if (submitting || !session) {
      return;
    }

    Keyboard.dismiss();

    setBookingError('');

    const validStudentId = /^\d{10}$/.test(
      studentId.trim(),
    );

    const validTopic =
      topic.trim().length >= 5;

    setStudentIdError(
      validStudentId
        ? ''
        : 'Student ID must be exactly 10 digits.',
    );

    setTopicError(
      validTopic
        ? ''
        : 'Topic must be at least 5 characters.',
    );

    if (!validStudentId || !validTopic) {
      return;
    }

    if (alreadyBooked) {
      setBookingError(
        'You have already booked this session.',
      );

      return;
    }

    try {
      await bookSession.mutateAsync({
        session_id: sessionId,
        student_id: studentId.trim(),
        topic: topic.trim(),
      });

      if (Platform.OS === 'web') {
        window.alert(
          'Your tutoring session has been booked successfully.',
        );

        navigation.goBack();
        return;
      }

      Alert.alert(
        'Booking Successful',
        'Your tutoring session has been booked successfully.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
        {
          cancelable: false,
        },
      );
    } catch (err) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        err.code === '23505'
      ) {
        setBookingError(
          'You have already booked this session.',
        );

        await retryBookings();
        return;
      }

      setBookingError(
        'Unable to book this session. Please check your internet connection and try again.',
      );
    }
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
          onRetry={error ? retry : retryBookings}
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : Platform.OS === 'android'
            ? 'height'
            : undefined
      }
      keyboardVerticalOffset={
        Platform.OS === 'ios' ? headerHeight : 0
      }
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sessionCard}>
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

          <View style={styles.sessionInfo}>
            <Text style={styles.subject}>
              {session.subject}
            </Text>

            <Text style={styles.tutor}>
              {session.tutor}
            </Text>

            <Text style={styles.schedule}>
              {session.day} · {session.start_time}
              {' - '}
              {session.end_time}
            </Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.title}>
            Booking Information
          </Text>

          <FormField
            label="Student ID"
            placeholder="Enter your student ID"
            value={studentId}
            error={studentIdError}
            keyboardType="number-pad"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!submitting && !alreadyBooked}
            onChangeText={(value) => {
              setStudentId(value);
              setStudentIdError('');
              setBookingError('');
            }}
          />

          <FormField
            label="Topic"
            placeholder="What topic do you need help with?"
            value={topic}
            error={topicError}
            multiline
            numberOfLines={4}
            editable={!submitting && !alreadyBooked}
            onChangeText={(value) => {
              setTopic(value);
              setTopicError('');
              setBookingError('');
            }}
          />

          {!!bookingError && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>
                {bookingError}
              </Text>
            </View>
          )}

          <PrimaryButton
            title={
              alreadyBooked
                ? 'Already Booked'
                : 'Confirm Booking'
            }
            onPress={handleSubmit}
            loading={submitting}
            disabled={
              submitting || alreadyBooked
            }
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 32,
  },

  sessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E4EA',
    marginBottom: 16,
  },

  circle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },

  initial: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.white,
  },

  sessionInfo: {
    flex: 1,
    marginLeft: 14,
  },

  subject: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },

  tutor: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },

  schedule: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },

  formCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 20,
  },

  errorContainer: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },

  errorText: {
    fontSize: 13,
    color: '#DC2626',
    lineHeight: 19,
  },
});