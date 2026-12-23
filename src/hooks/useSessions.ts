import {
  useState,
  useEffect,
  useCallback,
} from 'react';

import { getSessions } from '@/services/sessionsApi';

import type { TutorSession } from '@/types/tutoring';

export function useSessions() {
  const [sessions, setSessions] =
    useState<TutorSession[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    try {
      setError(null);

      const data = await getSessions();

      setSessions(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load sessions.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  const refresh = useCallback(async () => {
    setRefreshing(true);

    await loadSessions();
  }, [loadSessions]);

  const retry = useCallback(async () => {
    setLoading(true);

    await loadSessions();
  }, [loadSessions]);

  return {
    sessions,
    loading,
    refreshing,
    error,
    refresh,
    retry,
  };
}