import { Text } from 'react-native';

import {
  render,
  screen,
  fireEvent,
} from '@testing-library/react-native';

import ErrorBoundary from '@/components/ErrorBoundary';

jest.mock('expo-status-bar', () => ({
  StatusBar: () => null,
}));

describe('ErrorBoundary', () => {
  it('displays children when there is no error', async () => {
    await render(
      <ErrorBoundary>
        <Text>TutorHub is working</Text>
      </ErrorBoundary>,
    );

    expect(
      screen.getByText('TutorHub is working'),
    ).toBeTruthy();
  });

  it('shows a fallback and recovers after retry', async () => {
    let shouldCrash = true;

    const consoleSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    function TestComponent() {
      if (shouldCrash) {
        throw new Error('Test rendering error');
      }

      return <Text>App recovered</Text>;
    }

    try {
      await render(
        <ErrorBoundary>
          <TestComponent />
        </ErrorBoundary>,
      );

      expect(
        screen.getByText('Something went wrong'),
      ).toBeTruthy();

      expect(
        screen.getByText('Try again'),
      ).toBeTruthy();

      shouldCrash = false;

      await fireEvent.press(
        screen.getByText('Try again'),
      );

      expect(
        await screen.findByText('App recovered'),
      ).toBeTruthy();

      expect(
        screen.queryByText('Something went wrong'),
      ).toBeNull();
    } finally {
      consoleSpy.mockRestore();
    }
  });
});