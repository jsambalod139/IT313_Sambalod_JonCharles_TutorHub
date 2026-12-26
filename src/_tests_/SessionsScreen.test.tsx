import {
  render,
  screen,
  act,
} from '@testing-library/react-native';

import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

import SessionsScreen from '@/screens/SessionsScreen';

import { getSessions } from '@/services/sessionsApi';

import type { TutorSession } from '@/types/tutoring';

// Mock the sessions API
jest.mock('@/services/sessionsApi', () => ({
  getSessions: jest.fn(),
}));

// Mock navigation
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
}));

// Mock authentication
jest.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    session: {
      user: {
        id: 'test-user',
      },
    },
  }),
}));

// Mock bookings
jest.mock('@/hooks/useBookings', () => ({
  useBookings: () => ({
    bookings: [],
    isBooked: jest.fn(() => false),
    loading: false,
    refreshing: false,
    error: null,
    refresh: jest.fn(),
    retry: jest.fn(),
  }),
}));

// Mock Zustand filter store
jest.mock('@/store/useFilterStore', () => ({
  useFilterStore: (
    selector: (state: Record<string, unknown>) => unknown,
  ) =>
    selector({
      query: '',
      category: 'All',
      favorites: {},
      showFavorites: false,
      setQuery: jest.fn(),
      setCategory: jest.fn(),
      setShowFavorites: jest.fn(),
      toggleFavorite: jest.fn(),
      resetFilters: jest.fn(),
    }),
}));

// Mock Expo icons
jest.mock('@expo/vector-icons', () => ({
  Ionicons: () => null,
}));

// Mock safe area
jest.mock(
  'react-native-safe-area-context',
  () => {
    const { View } =
      jest.requireActual('react-native');

    return {
      SafeAreaView: View,
    };
  },
);

const mockGetSessions = jest.mocked(getSessions);

const mockSessions: TutorSession[] = [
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

describe('SessionsScreen', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    mockGetSessions.mockReset();

    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          gcTime: Infinity,
        },
      },
    });
  });

  afterEach(() => {
    queryClient.clear();
  });

  // Test 1 - Successful data loading
  it('displays tutoring sessions from the service', async () => {
    mockGetSessions.mockResolvedValue(
      mockSessions,
    );

    await render(
      <QueryClientProvider client={queryClient}>
        <SessionsScreen />
      </QueryClientProvider>,
    );

    expect(
      await screen.findByText('Data Structures'),
    ).toBeTruthy();

    expect(
      await screen.findByText('Calculus 1'),
    ).toBeTruthy();

    expect(
      screen.getByText('2 sessions'),
    ).toBeTruthy();

    expect(mockGetSessions).toHaveBeenCalled();
  });

  // Test 2 - Data followed by service error
  it('shows an error when refreshing sessions fails', async () => {
    mockGetSessions.mockResolvedValueOnce(
      mockSessions,
    );

    await render(
      <QueryClientProvider client={queryClient}>
        <SessionsScreen />
      </QueryClientProvider>,
    );

    // Verify successful data display
    expect(
      await screen.findByText('Data Structures'),
    ).toBeTruthy();

    // Simulate a failed API request
    mockGetSessions.mockRejectedValue(
      new Error('Unable to load sessions.'),
    );

    await act(async () => {
      await queryClient.refetchQueries({
        queryKey: ['sessions'],
      });
    });

    // Verify error handling
    expect(
      await screen.findByText(
        'Unable to load sessions.',
      ),
    ).toBeTruthy();

    expect(
      screen.queryByText('Data Structures'),
    ).toBeNull();

    expect(mockGetSessions).toHaveBeenCalledTimes(2);
  });
});