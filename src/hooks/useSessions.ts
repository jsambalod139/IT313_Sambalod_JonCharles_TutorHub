import { useQuery } from '@tanstack/react-query';

import { getSessions } from '@/services/sessionsApi';

import type { TutorSession } from '@/types/tutoring';

export function useSessions() {
  const {
    data,
    isPending,
    isRefetching,
    error,
    refetch,
  } = useQuery<TutorSession[], Error>({
    queryKey: ['sessions'],
    queryFn: getSessions,
    networkMode: 'always',
  });

  async function refresh() {
    await refetch();
  }

  async function retry() {
    await refetch();
  }

  return {
    sessions: data ?? [],
    loading: isPending,
    refreshing: isRefetching,
    error: error?.message ?? null,
    refresh,
    retry,
  };
}