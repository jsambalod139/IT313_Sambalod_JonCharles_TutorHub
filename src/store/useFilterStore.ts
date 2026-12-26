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

  setShowFavorites: (value: boolean) => void;

  resetFilters: () => void;
};

export const useFilterStore = create<FilterState>()(
  persist(
    (set, get) => ({
      query: '',

      category: 'All',

      favorites: {},

      showFavorites: false,

      setQuery: (query) =>
        set({ query }),

      setCategory: (category) =>
        set({ category }),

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
              : [...userFavorites, sessionId];

          return {
            favorites: {
              ...state.favorites,
              [userId]: updatedFavorites,
            },
          };
        });
      },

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

      setShowFavorites: (value) =>
        set({
          showFavorites: value,
        }),

      resetFilters: () =>
        set({
          query: '',
          category: 'All',
          showFavorites: false,
        }),
    }),
    {
      name: 'tutorhub-filter-storage',

      storage: createJSONStorage(
        () => AsyncStorage,
      ),

      partialize: (state) => ({
        query: state.query,
        category: state.category,
        favorites: state.favorites,
      }),
    },
  ),
);