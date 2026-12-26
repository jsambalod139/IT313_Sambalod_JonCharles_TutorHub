import type { TutorSession } from '@/types/tutoring';

export function hasConflict(
  candidate: TutorSession,
  bookedSessions: TutorSession[],
): TutorSession | null {
  const conflict = bookedSessions.find(
    (booked) =>
      candidate.day === booked.day &&
      candidate.start_time < booked.end_time &&
      candidate.end_time > booked.start_time,
  );

  return conflict ?? null;
}