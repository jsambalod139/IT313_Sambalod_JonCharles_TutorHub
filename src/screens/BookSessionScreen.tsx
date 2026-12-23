import { useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';

import { sessions } from '../data/sessions';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'BookSession'
>;

export default function BookSessionScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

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
    const validStudentId = studentId.trim().length > 0;
    const validTopic = topic.trim().length > 0;

    setStudentIdError(
      validStudentId
        ? ''
        : 'Student ID is required.',
    );

    setTopicError(
      validTopic
        ? ''
        : 'Topic is required.',
    );

    if (!validStudentId || !validTopic) {
      return;
    }

    Alert.alert(
      'Booking Successful',
      'Your tutoring session has been booked.',
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ],
    );
  }

  if (!session) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          Session not found.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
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
            autoCapitalize="none"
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
    backgroundColor: '#F3F4F8',
  },

  content: {
    padding: 16,
    paddingBottom: 32,
  },

  sessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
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
    color: '#FFFFFF',
  },

  sessionInfo: {
    flex: 1,
    marginLeft: 14,
  },

  subject: {
    fontSize: 17,
    fontWeight: '700',
    color: '#17172E',
  },

  tutor: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },

  schedule: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },

  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#17172E',
    marginBottom: 20,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F8',
  },

  emptyText: {
    fontSize: 16,
    color: '#64748B',
  },
});