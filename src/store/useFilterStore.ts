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

  setQuery: (query: string) => void;
  setCategory: (category: Category | 'All') => void;

  resetFilters: () => void;
};

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      query: '',
      category: 'All',

      setQuery: (query) =>
        set({ query }),

      setCategory: (category) =>
        set({ category }),

      resetFilters: () =>
        set({
          query: '',
          category: 'All',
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
      }),
    },
  ),
);