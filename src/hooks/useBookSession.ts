import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '@/context/AuthContext';

import {
  createBooking,
  cancelBooking,
  checkInBooking,
} from '@/services/bookingsApi';

import type {
  CreateBookingInput,
} from '@/services/bookingsApi';

export function useBookSession() {
  const queryClient = useQueryClient();

  const { session } = useAuth();

  const userId = session?.user.id;

  return useMutation({
    mutationFn: (input: CreateBookingInput) =>
      createBooking(input),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings', userId],
      });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  const { session } = useAuth();

  const userId = session?.user.id;

  return useMutation({
    mutationFn: (bookingId: number) =>
      cancelBooking(bookingId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings', userId],
      });
    },
  });
}

export function useCheckInBooking() {
  const queryClient = useQueryClient();

  const { session } = useAuth();

  const userId = session?.user.id;

  return useMutation({
    mutationFn: (bookingId: number) =>
      checkInBooking(bookingId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings', userId],
      });
    },
  });
}