import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

import { sessions } from '../data/sessions';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

export default function SessionDetailsScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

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
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Ionicons
            name="person-outline"
            size={22}
            color="#1B1464"
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>Tutor</Text>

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
            color="#1B1464"
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>Schedule</Text>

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
            color="#1B1464"
          />

          <View style={styles.infoContent}>
            <Text style={styles.label}>Room</Text>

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
            color="#1B1464"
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

      <Pressable
        style={({ pressed }) => [
          styles.bookButton,
          pressed && styles.pressed,
        ]}
        onPress={() =>
          navigation.navigate('BookSession', {
            sessionId: session.id,
          })
        }
      >
        <Ionicons
          name="calendar-outline"
          size={20}
          color="#FFFFFF"
        />

        <Text style={styles.buttonText}>
          Book Session
        </Text>
      </Pressable>
    </ScrollView>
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

  headerCard: {
    backgroundColor: '#FFFFFF',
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
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '700',
  },

  subject: {
    fontSize: 22,
    fontWeight: '700',
    color: '#17172E',
    textAlign: 'center',
  },

  category: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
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
    color: '#64748B',
    marginBottom: 4,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#17172E',
  },

  divider: {
    height: 1,
    backgroundColor: '#E2E4EA',
    marginVertical: 6,
  },

  descriptionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#17172E',
    marginBottom: 10,
  },

  description: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
  },

  bookButton: {
    backgroundColor: '#1B1464',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.8,
  },

  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F8',
  },

  emptyText: {
    fontSize: 16,
    color: '#64748B',
  },
});