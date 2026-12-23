import { supabase } from '@/services/supabase';

import type { Booking } from '@/types/tutoring';

export type CreateBookingInput = {
  session_id: number;
  student_id: string;
  topic: string;
};

export async function getBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', {
      ascending: false,
    });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function createBooking(
  input: CreateBookingInput,
): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      session_id: input.session_id,
      student_id: input.student_id.trim(),
      topic: input.topic.trim(),
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function cancelBooking(
  bookingId: number,
): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId)
    .select('id')
    .single();

  if (error) {
    throw error;
  }
}

export async function checkInBooking(
  bookingId: number,
): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .update({
      checked_in: true,
    })
    .eq('id', bookingId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}