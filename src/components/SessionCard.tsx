import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';

import type { TutorSession } from '../types/tutoring';

type Props = {
  session: TutorSession;
  booked: boolean;
  onPress: () => void;
};

export default function SessionCard({
  session,
  booked,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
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

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.subject}>
            {session.subject}
          </Text>

          {booked && (
            <Text style={styles.badge}>
              Booked
            </Text>
          )}
        </View>

        <Text style={styles.schedule}>
          {session.category} · {session.day}{' '}
          {session.start_time}
        </Text>

        <Text
          style={styles.description}
          numberOfLines={2}
        >
          {session.description}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E4EA',

    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOpacity: 0.06,
        shadowRadius: 4,
        shadowOffset: {
          width: 0,
          height: 2,
        },
      },
      android: {
        elevation: 2,
      },
    }),
  },

  pressed: {
    opacity: 0.8,
  },

  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },

  initial: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },

  content: {
    flex: 1,
    marginLeft: 12,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },

  subject: {
    color: '#17172E',
    fontSize: 15,
    fontWeight: '700',
  },

  badge: {
    backgroundColor: '#FFC107',
    color: '#17172E',
    fontSize: 10,
    fontWeight: '600',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },

  schedule: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 4,
  },

  description: {
    color: '#334155',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
});