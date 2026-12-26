import { Component } from 'react';

import type {
  ErrorInfo,
  ReactNode,
} from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
};

export default class ErrorBoundary extends Component<
  Props,
  State
> {
  state: State = {
    hasError: false,
  };

  static getDerivedStateFromError(): State {
    return {
      hasError: true,
    };
  }

  componentDidCatch(
    error: Error,
    errorInfo: ErrorInfo,
  ) {
    if (__DEV__) {
      console.error(
        'ErrorBoundary caught an error:',
        error,
        errorInfo.componentStack,
      );
    }
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <StatusBar style="dark" />

          <View style={styles.card}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>
                !
              </Text>
            </View>

            <Text style={styles.title}>
              Something went wrong
            </Text>

            <Text style={styles.description}>
              TutorHub encountered an unexpected
              error. Please try again.
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Try again"
              onPress={this.handleRetry}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.buttonText}>
                Try again
              </Text>
            </Pressable>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F8',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E4EA',
    padding: 28,
    alignItems: 'center',
  },

  iconContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  icon: {
    fontSize: 48,
    fontWeight: '700',
    color: '#DC2626',
  },

  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#17172E',
    textAlign: 'center',
    marginBottom: 12,
  },

  description: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },

  button: {
    width: '100%',
    backgroundColor: '#1B1464',
    borderRadius: 12,
    minHeight: 50,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.8,
  },
});