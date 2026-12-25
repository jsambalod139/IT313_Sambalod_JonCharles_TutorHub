import { useMemo } from 'react';

import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  RefreshControl,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useNavigation } from '@react-navigation/native';

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';

import StatusView from '@/components/StatusView';

import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';

export default function MyBookingsScreen() {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<RootStackParamList>
    >();

  const {
    bookings,
    loading,
    refreshing,
    error,
    refresh,
    retry,
  } = useBookings();

  const {
    sessions,
    loading: sessionsLoading,
    refreshing: sessionsRefreshing,
    error: sessionsError,
    refresh: refreshSessions,
    retry: retrySessions,
  } = useSessions();

  const sessionMap = useMemo(() => {
    return new Map(
      sessions.map((session) => [
        session.id,
        session,
      ]),
    );
  }, [sessions]);

  async function handleRefresh() {
    await Promise.all([
      refresh(),
      refreshSessions(),
    ]);
  }

  async function handleRetry() {
    await Promise.all([
      retry(),
      retrySessions(),
    ]);
  }

  if (loading || sessionsLoading) {
    return (
      <View style={styles.container}>
        <StatusView
          type="loading"
          message="Loading your bookings..."
        />
      </View>
    );
  }

  if (error || sessionsError) {
    return (
      <View style={styles.container}>
        <StatusView
          type="error"
          message="Unable to load your bookings."
          onRetry={handleRetry}
        />
      </View>
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['bottom']}
    >
      <FlatList
        data={bookings}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={
              refreshing || sessionsRefreshing
            }
            onRefresh={handleRefresh}
            colors={['#1B1464']}
            tintColor="#1B1464"
          />
        }
        ListHeaderComponent={
  bookings.length > 0 ? (
    <Text style={styles.bookingCount}>
      {bookings.length}{' '}
      {bookings.length === 1
        ? 'booking'
        : 'bookings'}
    </Text>
  ) : undefined
}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="calendar-outline"
                size={48}
                color="#1B1464"
              />
            </View>

            <Text style={styles.title}>
              No bookings yet
            </Text>

            <Text style={styles.description}>
              Your booked tutoring sessions will
              appear here.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const session = sessionMap.get(
            item.session_id,
          );

          if (!session) {
            return (
              <View style={styles.bookingCard}>
                <Text style={styles.subject}>
                  Session unavailable
                </Text>

                <Text style={styles.tutor}>
                  {item.topic}
                </Text>
              </View>
            );
          }

          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                `View ${session.subject} details`
              }
              style={({ pressed }) => [
                styles.bookingCard,
                pressed && styles.pressed,
              ]}
              onPress={() =>
                navigation.navigate(
                  'SessionDetails',
                  {
                    sessionId: session.id,
                  },
                )
              }
            >
              <View style={styles.cardHeader}>
                <View
                  style={[
                    styles.circle,
                    {
                      backgroundColor:
                        session.color,
                    },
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
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color="#94A3B8"
                />
              </View>

              <View style={styles.divider} />

              <View style={styles.infoRow}>
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color="#1B1464"
                />

                <Text style={styles.infoText}>
                  {session.day} ·{' '}
                  {session.start_time}
                  {' - '}
                  {session.end_time}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons
                  name="location-outline"
                  size={18}
                  color="#1B1464"
                />

                <Text style={styles.infoText}>
                  {session.room}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons
                  name="document-text-outline"
                  size={18}
                  color="#1B1464"
                />

                <Text style={styles.infoText}>
                  {item.topic}
                </Text>
              </View>

              {item.checked_in && (
                <View style={styles.checkedBadge}>
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color="#16A34A"
                  />

                  <Text style={styles.checkedText}>
                    Checked in
                  </Text>
                </View>
              )}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F8',
  },

  list: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },

  bookingCount: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 16,
    marginBottom: 12,
  },

  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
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

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  circle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },

  initial: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  sessionInfo: {
    flex: 1,
    marginHorizontal: 12,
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

  divider: {
    height: 1,
    backgroundColor: '#E2E4EA',
    marginVertical: 14,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },

  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },

  checkedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#DCFCE7',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 4,
    gap: 5,
  },

  checkedText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16A34A',
  },

  pressed: {
    opacity: 0.8,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },

  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E8E7F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#17172E',
    marginBottom: 8,
  },

  description: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 21,
  },
});