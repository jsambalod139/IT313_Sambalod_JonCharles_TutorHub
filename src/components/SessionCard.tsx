import {
  memo,
  useCallback,
} from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { TutorSession } from '../types/tutoring';

import { useAuth } from '@/context/AuthContext';
import { useFilterStore } from '@/store/useFilterStore';

type Props = {
  session: TutorSession;
  booked: boolean;
  conflict?: boolean;
  onPress: (sessionId: number) => void;
};

function SessionCard({
  session,
  booked,
  conflict = false,
  onPress,
}: Props) {
  const { session: authSession } = useAuth();

  const userId = authSession?.user.id;

  const toggleFavorite = useFilterStore(
    (state) => state.toggleFavorite,
  );

  const favorite = useFilterStore(
    (state) =>
      userId
        ? (
            state.favorites[userId] ?? []
          ).includes(session.id)
        : false,
  );

  const handleFavorite = useCallback(() => {
    if (!userId) {
      return;
    }

    toggleFavorite(userId, session.id);
  }, [userId, toggleFavorite, session.id]);

  const handlePress = useCallback(() => {
    onPress(session.id);
  }, [onPress, session.id]);

  return (
    <View
      style={[
        styles.card,
        !booked && conflict && styles.conflictCard,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          `View ${session.subject} session details`
        }
        onPress={handlePress}
        style={({ pressed }) => [
          styles.cardContent,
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

            {!booked && conflict && (
              <Text style={styles.conflictBadge}>
                Conflict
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

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          favorite
            ? `Remove ${session.subject} from favorites`
            : `Add ${session.subject} to favorites`
        }
        accessibilityState={{
          selected: favorite,
          disabled: !userId,
        }}
        disabled={!userId}
        onPress={handleFavorite}
        style={({ pressed }) => [
          styles.favoriteButton,
          favorite && styles.favoriteActive,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons
          name={
            favorite
              ? 'heart'
              : 'heart-outline'
          }
          size={24}
          color={
            favorite
              ? '#DC2626'
              : '#64748B'
          }
        />
      </Pressable>
    </View>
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

  cardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  conflictCard: {
    borderColor: '#FCA5A5',
  },

  pressed: {
    opacity: 0.7,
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
    flexShrink: 1,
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

  conflictBadge: {
    backgroundColor: '#FEE2E2',
    color: '#DC2626',
    fontSize: 10,
    fontWeight: '700',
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

  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
    backgroundColor: '#F8FAFC',
  },

  favoriteActive: {
    backgroundColor: '#FEF2F2',
  },
});

export default memo(SessionCard);