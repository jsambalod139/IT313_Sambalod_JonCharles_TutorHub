import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Pressable,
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
import { useAuth } from '@/context/AuthContext';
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

  const { session: authSession } = useAuth();

  const userId = authSession?.user.id;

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

  const favorites = useFilterStore(
    (state) => state.favorites,
  );

  const showFavorites = useFilterStore(
    (state) => state.showFavorites,
  );

  const setShowFavorites = useFilterStore(
    (state) => state.setShowFavorites,
  );

  const resetFilters = useFilterStore(
    (state) => state.resetFilters,
  );

  // Favorites belonging to the current account
  const userFavorites = userId
    ? favorites[userId] ?? []
    : [];

  const favoriteSessions = sessions.filter(
    (item) => userFavorites.includes(item.id),
  );

  const favoriteCount = favoriteSessions.length;

  // Apply favorites filter
  const visibleSessions = showFavorites
    ? favoriteSessions
    : sessions;

  // Apply search and category filters
  const filteredSessions = filterSessions(
    visibleSessions,
    query,
    category,
  );

  // Use the complete session list for conflict checks
  const bookedSessions = sessions.filter(
    (item) => isBooked(item.id),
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

  function handleFavoritesFilter() {
    setShowFavorites(!showFavorites);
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

      {/* Favorites filter */}
      <View style={styles.favoriteRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Show favorites only"
          accessibilityState={{
            selected: showFavorites,
          }}
          onPress={handleFavoritesFilter}
          style={({ pressed }) => [
            styles.favoriteFilter,
            showFavorites &&
              styles.favoriteFilterActive,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name={
              showFavorites
                ? 'heart'
                : 'heart-outline'
            }
            size={18}
            color={
              showFavorites
                ? '#FFFFFF'
                : '#DC2626'
            }
          />

          <Text
            style={[
              styles.favoriteFilterText,
              showFavorites &&
                styles.favoriteFilterTextActive,
            ]}
          >
            Favorites ({favoriteCount})
          </Text>
        </Pressable>

        {(showFavorites ||
          query.length > 0 ||
          category !== 'All') && (
          <Pressable
            accessibilityRole="button"
            onPress={resetFilters}
            style={({ pressed }) => [
              styles.clearButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="refresh-outline"
              size={17}
              color={colors.primary}
            />

            <Text style={styles.clearText}>
              Clear filters
            </Text>
          </Pressable>
        )}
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
            {showFavorites
              ? filteredSessions.length === 1
                ? 'favorite session'
                : 'favorite sessions'
              : filteredSessions.length === 1
                ? 'session'
                : 'sessions'}
          </Text>
        }
        ListEmptyComponent={
          showFavorites && favoriteCount === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="heart-outline"
                  size={48}
                  color="#DC2626"
                />
              </View>

              <Text style={styles.emptyTitle}>
                No favorites yet
              </Text>

              <Text style={styles.emptyDescription}>
                Tap the heart icon on a session
                to save it to your favorites.
              </Text>

              <Pressable
                accessibilityRole="button"
                onPress={resetFilters}
                style={({ pressed }) => [
                  styles.browseButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.browseText}>
                  Browse Sessions
                </Text>
              </Pressable>
            </View>
          ) : (
            <StatusView
              type="empty"
              message={
                showFavorites
                  ? 'No favorites match your filters.'
                  : 'No sessions match your search.'
              }
            />
          )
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

  favoriteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    marginTop: 6,
    marginBottom: 4,
    gap: 8,
  },

  favoriteFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 6,
  },

  favoriteFilterActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },

  favoriteFilterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#DC2626',
  },

  favoriteFilterTextActive: {
    color: '#FFFFFF',
  },

  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    gap: 5,
  },

  clearText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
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

  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },

  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },

  emptyDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 20,
  },

  browseButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
  },

  browseText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.7,
  },
});