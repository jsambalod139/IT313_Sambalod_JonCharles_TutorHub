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

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  const [studentId, setStudentId] = useState('');

  const [topic, setTopic] = useState('');

  const [studentIdError, setStudentIdError] =
    useState('');

  const [topicError, setTopicError] =
    useState('');

  function handleSubmit() {
    Keyboard.dismiss();

    const validStudentId = /^\d{10}$/.test(
      studentId,
    );

    const validTopic = topic.trim().length >= 5;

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

    if (Platform.OS === 'web') {
      window.alert('Booking details confirmed.');
      navigation.goBack();
      return;
    }

    Alert.alert(
      'Booking Confirmation',
      'Your booking details have been confirmed.',
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ],
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusView
          type="loading"
          message="Loading session details..."
        />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <StatusView
          type="error"
          message={error}
          onRetry={retry}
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
            onChangeText={(value) => {
              setStudentId(value);
              setStudentIdError('');
            }}
          />

          <FormField
            label="Topic"
            placeholder="What topic do you need help with?"
            value={topic}
            error={topicError}
            multiline
            numberOfLines={4}
            onChangeText={(value) => {
              setTopic(value);
              setTopicError('');
            }}
          />

          <PrimaryButton
            title="Confirm Booking"
            onPress={handleSubmit}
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
});