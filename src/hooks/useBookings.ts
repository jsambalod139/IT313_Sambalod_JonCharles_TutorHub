import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/context/AuthContext';

import { getBookings } from '@/services/bookingsApi';

export function useBookings() {
  const { session } = useAuth();

  const userId = session?.user.id;

  const {
    data,
    isLoading,
    isRefetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['bookings', userId],
    queryFn: getBookings,
    enabled: !!userId,
  });

  const bookings = data ?? [];

  function isBooked(sessionId: number) {
    return bookings.some(
      (booking) =>
        booking.session_id === sessionId,
    );
  }

  function getBookingBySessionId(
    sessionId: number,
  ) {
    return bookings.find(
      (booking) =>
        booking.session_id === sessionId,
    );
  }

  async function refresh() {
    await refetch();
  }

  async function retry() {
    await refetch();
  }

  return {
    bookings,
    bookingCount: bookings.length,
    loading: isLoading,
    refreshing: isRefetching,
    error: error
      ? 'Unable to load bookings. Please try again.'
      : null,
    isBooked,
    getBookingBySessionId,
    refresh,
    retry,
  };
}