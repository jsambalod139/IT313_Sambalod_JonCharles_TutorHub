import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useNavigation } from '@react-navigation/native';

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import type { Category } from '@/types/tutoring';

import SessionCard from '@/components/SessionCard';
import FilterChip from '@/components/FilterChip';
import StatusView from '@/components/StatusView';

import { colors } from '@/theme/colors';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useFilterStore } from '@/store/useFilterStore';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

const categories: (Category | 'All')[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export default function SessionsScreen() {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<RootStackParamList>
    >();

  const {
    sessions,
    loading,
    refreshing,
    error,
    refresh,
    retry,
  } = useSessions();

  const {
    bookings,
    isBooked,
    loading: bookingsLoading,
    refreshing: bookingsRefreshing,
    error: bookingsError,
    refresh: refreshBookings,
    retry: retryBookings,
  } = useBookings();

  const query = useFilterStore(
    (state) => state.query,
  );

  const category = useFilterStore(
    (state) => state.category,
  );

  const setQuery = useFilterStore(
    (state) => state.setQuery,
  );

  const setCategory = useFilterStore(
    (state) => state.setCategory,
  );

  const filteredSessions = filterSessions(
    sessions,
    query,
    category,
  );

  // Get all sessions booked by the current user
  const bookedSessions = sessions.filter(
    (session) => isBooked(session.id),
  );

  async function handleRefresh() {
    await Promise.all([
      refresh(),
      refreshBookings(),
    ]);
  }

  async function handleRetry() {
    await Promise.all([
      retry(),
      retryBookings(),
    ]);
  }

  if (loading || bookingsLoading) {
    return (
      <SafeAreaView
        style={styles.container}
        edges={['bottom']}
      >
        <StatusView
          type="loading"
          message="Loading sessions..."
        />
      </SafeAreaView>
    );
  }

  if (error || bookingsError) {
    return (
      <SafeAreaView
        style={styles.container}
        edges={['bottom']}
      >
        <StatusView
          type="error"
          message={
            error ||
            bookingsError ||
            'Unable to load sessions.'
          }
          onRetry={handleRetry}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['bottom']}
    >
      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={20}
          color={colors.textSecondary}
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Search subject or tutor..."
          placeholderTextColor={colors.placeholder}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
        />

        {query.length > 0 && (
          <Ionicons
            name="close-circle"
            size={20}
            color={colors.textSecondary}
            onPress={() => setQuery('')}
          />
        )}
      </View>

      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {categories.map((item) => (
            <FilterChip
              key={item}
              label={item}
              selected={category === item}
              onPress={() => setCategory(item)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredSessions}
        extraData={bookings}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={
              refreshing || bookingsRefreshing
            }
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <Text style={styles.sessionCount}>
            {filteredSessions.length}{' '}
            {filteredSessions.length === 1
              ? 'session'
              : 'sessions'}
          </Text>
        }
        ListEmptyComponent={
          <StatusView
            type="empty"
            message="No sessions match your search."
          />
        }
        renderItem={({ item }) => {
          const booked = isBooked(item.id);

          const conflict =
            !booked &&
            hasConflict(
              item,
              bookedSessions,
            ) !== null;

          return (
            <SessionCard
              session={item}
              booked={booked}
              conflict={conflict}
              onPress={() =>
                navigation.navigate(
                  'SessionDetails',
                  {
                    sessionId: item.id,
                  },
                )
              }
            />
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 12,
    minHeight: 48,
  },

  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },

  filterContainer: {
    marginTop: 12,
    marginBottom: 4,
  },

  filters: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },

  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },

  sessionCount: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 12,
    marginBottom: 12,
  },
});