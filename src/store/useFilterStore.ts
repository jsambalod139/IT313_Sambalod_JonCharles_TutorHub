import { create } from 'zustand';

import {
  persist,
  createJSONStorage,
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Category } from '@/types/tutoring';

type FilterState = {
  query: string;

  category: Category | 'All';

  favorites: Record<string, number[]>;

  showFavorites: boolean;

  setQuery: (query: string) => void;

  setCategory: (
    category: Category | 'All',
  ) => void;

  toggleFavorite: (
    userId: string,
    sessionId: number,
  ) => void;

  isFavorite: (
    userId: string,
    sessionId: number,
  ) => boolean;

  setShowFavorites: (
    value: boolean,
  ) => void;

  resetFilters: () => void;
};

type SavedFilters = Pick<
  FilterState,
  'query' | 'category' | 'favorites'
>;

const STORAGE_KEY = 'tutorhub:filter:v1';

const LEGACY_KEY = 'tutorhub-filter-storage';

// Persistent storage with support for older data.
const filterStorage =
  createJSONStorage<SavedFilters>(() => ({
    async getItem(key) {
      const current =
        await AsyncStorage.getItem(key);

      if (current !== null) {
        return current;
      }

      // Restore filters from the previous key.
      const previous =
        await AsyncStorage.getItem(LEGACY_KEY);

      if (!previous) {
        return null;
      }

      const parsed = JSON.parse(previous);

      const migrated = JSON.stringify({
        state: {
          query: parsed.state?.query ?? '',

          category:
            parsed.state?.category ?? 'All',

          favorites:
            parsed.state?.favorites ?? {},
        },

        version: 1,
      });

      await AsyncStorage.setItem(
        key,
        migrated,
      );

      await AsyncStorage
        .removeItem(LEGACY_KEY)
        .catch(() => undefined);

      return migrated;
    },

    setItem: (key, value) =>
      AsyncStorage.setItem(key, value),

    removeItem: (key) =>
      AsyncStorage.removeItem(key),
  }));

export const useFilterStore = create<FilterState>()(
  persist(
    (set, get) => ({
      // Initial state
      query: '',

      category: 'All',

      favorites: {},

      showFavorites: false,

      // Update search text
      setQuery: (query) =>
        set({
          query,
        }),

      // Update selected category
      setCategory: (category) =>
        set({
          category,
        }),

      // Add or remove a favorite session
      toggleFavorite: (userId, sessionId) => {
        if (!userId) {
          return;
        }

        set((state) => {
          const userFavorites =
            state.favorites[userId] ?? [];

          const alreadyFavorite =
            userFavorites.includes(sessionId);

          const updatedFavorites =
            alreadyFavorite
              ? userFavorites.filter(
                  (id) => id !== sessionId,
                )
              : [
                  ...userFavorites,
                  sessionId,
                ];

          return {
            favorites: {
              ...state.favorites,

              [userId]: updatedFavorites,
            },
          };
        });
      },

      // Check whether a session is a favorite
      isFavorite: (userId, sessionId) => {
        if (!userId) {
          return false;
        }

        const userFavorites =
          get().favorites[userId] ?? [];

        return userFavorites.includes(
          sessionId,
        );
      },

      // Toggle favorites-only display
      setShowFavorites: (value) =>
        set({
          showFavorites: value,
        }),

      // Reset search and category filters
      resetFilters: () =>
        set({
          query: '',
          category: 'All',
          showFavorites: false,
        }),
    }),

    {
      name: STORAGE_KEY,

      version: 1,

      storage: filterStorage,

      // Persist only the required data.
      partialize: (state) => ({
        query: state.query,

        category: state.category,

        favorites: state.favorites,
      }),
    },
  ),
);