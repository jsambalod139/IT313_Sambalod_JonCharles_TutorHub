import { create } from 'zustand';

import type { Category } from '@/types/tutoring';

type FilterState = {
  query: string;
  category: Category | 'All';

  setQuery: (query: string) => void;
  setCategory: (category: Category | 'All') => void;

  resetFilters: () => void;
};

export const useFilterStore = create<FilterState>(
  (set) => ({
    query: '',
    category: 'All',

    setQuery: (query) => set({ query }),

    setCategory: (category) => set({ category }),

    resetFilters: () =>
      set({
        query: '',
        category: 'All',
      }),
  }),
);