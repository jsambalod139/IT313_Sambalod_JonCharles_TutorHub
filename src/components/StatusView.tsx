import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { colors } from '@/theme/colors';

type Props = {
  type: 'loading' | 'error' | 'empty';
  message: string;
  onRetry?: () => void;
};

export default function StatusView({
  type,
  message,
  onRetry,
}: Props) {
  return (
    <View style={styles.container}>
      {type === 'loading' && (
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />
      )}

      {type === 'error' && (
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={colors.error}
        />
      )}

      {type === 'empty' && (
        <Ionicons
          name="search-outline"
          size={44}
          color={colors.placeholder}
        />
      )}

      <Text
        style={[
          styles.message,
          type === 'error' && styles.errorText,
        ]}
      >
        {message}
      </Text>

      {type === 'error' && onRetry && (
        <Pressable
          accessibilityRole="button"
          onPress={onRetry}
          style={({ pressed }) => [
            styles.retryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.retryText}>
            Retry
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 60,
  },

  message: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 12,
  },

  errorText: {
    color: colors.error,
  },

  retryButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 28,
    paddingVertical: 12,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  retryText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },

  pressed: {
    opacity: 0.8,
  },
});