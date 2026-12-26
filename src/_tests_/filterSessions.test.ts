import { filterSessions } from '@/utils/filterSessions';

import type { TutorSession } from '@/types/tutoring';

const sessions: TutorSession[] = [
  {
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
  },
  {
    id: 2,
    subject: 'Calculus 1',
    tutor: 'Miguel Santos',
    category: 'Math',
    description: 'Limits and derivatives',
    day: 'Mon',
    start_time: '15:30',
    end_time: '17:00',
    room: 'Science Hall, Room 201',
    lat: 8.4549,
    lng: 124.6325,
    seats: 8,
    color: '#7C3AED',
  },
];

describe('filterSessions', () => {
  it('returns all sessions for an empty search', () => {
    const result = filterSessions(
      sessions,
      '',
      'All',
    );

    expect(result).toEqual(sessions);
  });
});