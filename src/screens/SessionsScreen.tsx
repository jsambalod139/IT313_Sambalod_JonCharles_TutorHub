import { useState } from 'react';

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
import type { RootStackParamList } from '../navigation/types';

import SessionCard from '../components/SessionCard';
import FilterChip from '../components/FilterChip';

import { sessions } from '../data/sessions';
import { filterSessions } from '../utils/filterSessions';

import type { Category } from '../types/tutoring';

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

  const [query, setQuery] = useState('');

  const [category, setCategory] =
    useState<Category | 'All'>('All');

  const [refreshing, setRefreshing] =
    useState(false);

  const filteredSessions = filterSessions(
    sessions,
    query,
    category,
  );

  function handleRefresh() {
    setRefreshing(true);

    setTimeout(() => {
      setRefreshing(false);
    }, 500);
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
          color="#64748B"
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Search subject or tutor..."
          placeholderTextColor="#94A3B8"
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
        />

        {query.length > 0 && (
          <Ionicons
            name="close-circle"
            size={20}
            color="#64748B"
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
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#1B1464']}
            tintColor="#1B1464"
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
          <View style={styles.emptyContainer}>
            <Ionicons
              name="search-outline"
              size={44}
              color="#94A3B8"
            />

            <Text style={styles.emptyText}>
              No sessions match your search.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            booked={false}
            onPress={() =>
              navigation.navigate('SessionDetails', {
                sessionId: item.id,
              })
            }
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F8',
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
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
    color: '#17172E',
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
    color: '#64748B',
    marginTop: 12,
    marginBottom: 12,
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },

  emptyText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
  },
});