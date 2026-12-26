import { hasConflict } from '@/utils/hasConflict';

import type { TutorSession } from '@/types/tutoring';

const bookedSession: TutorSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz',
  category: 'Programming',
  description: 'Linked lists and trees',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Building, Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
};

const candidate: TutorSession = {
  ...bookedSession,
  id: 2,
  subject: 'Calculus 1',
  category: 'Math',
  start_time: '15:30',
  end_time: '17:00',
};

describe('hasConflict', () => {
  // Test 1 - Overlapping schedules
  it('detects overlapping schedules', () => {
    const result = hasConflict(
      candidate,
      [bookedSession],
    );

    expect(result).toEqual(bookedSession);
  });

  // Test 2 - Touching schedules
  it('returns null for touching schedules', () => {
    const result = hasConflict(
      {
        ...candidate,
        start_time: '16:30',
        end_time: '17:30',
      },
      [bookedSession],
    );

    expect(result).toBeNull();
  });

  // Test 3 - Different days
  it('returns null for different days', () => {
    const result = hasConflict(
      {
        ...candidate,
        day: 'Tue',
      },
      [bookedSession],
    );

    expect(result).toBeNull();
  });

  // Test 4 - Empty booking list
  it('returns null for an empty booking list', () => {
    const result = hasConflict(
      candidate,
      [],
    );

    expect(result).toBeNull();
  });
});