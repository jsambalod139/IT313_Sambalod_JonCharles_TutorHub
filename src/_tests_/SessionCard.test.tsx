import {
  render,
  screen,
} from '@testing-library/react-native';

import SessionCard from '@/components/SessionCard';

import type { TutorSession } from '@/types/tutoring';

jest.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    session: {
      user: {
        id: 'test-user',
      },
    },
  }),
}));

jest.mock('@/store/useFilterStore', () => ({
  useFilterStore: (
    selector: (state: {
      favorites: Record<string, number[]>;
      toggleFavorite: () => void;
    }) => unknown,
  ) =>
    selector({
      favorites: {},
      toggleFavorite: jest.fn(),
    }),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: () => null,
}));

const session: TutorSession = {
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

describe('SessionCard', () => {
  it('displays session details and booked badge', async () => {
    await render(
      <SessionCard
        session={session}
        booked={true}
        onPress={jest.fn()}
      />,
    );

    expect(
      screen.getByText('Data Structures'),
    ).toBeTruthy();

    expect(
      screen.getByText('Booked'),
    ).toBeTruthy();

    expect(
      screen.getByText('Linked lists and trees'),
    ).toBeTruthy();

    expect(
      screen.queryByText('Conflict'),
    ).toBeNull();
  });

  it('displays conflict badge for an unbooked session', async () => {
    await render(
      <SessionCard
        session={session}
        booked={false}
        conflict={true}
        onPress={jest.fn()}
      />,
    );

    expect(
      screen.getByText('Conflict'),
    ).toBeTruthy();

    expect(
      screen.queryByText('Booked'),
    ).toBeNull();
  });
});