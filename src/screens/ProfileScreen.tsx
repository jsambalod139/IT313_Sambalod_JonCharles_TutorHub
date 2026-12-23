import { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '@/context/AuthContext';
import { signOut } from '@/services/authApi';

export default function ProfileScreen() {
  const { session } = useAuth();

  const [loading, setLoading] =
    useState(false);

  const [showConfirmation, setShowConfirmation] =
    useState(false);

  const [error, setError] =
    useState('');

  async function handleLogout() {
    if (loading) {
      return;
    }

    try {
      setLoading(true);
      setError('');

      await signOut();
    } catch {
      setError(
        'Unable to log out. Please try again.',
      );

      setShowConfirmation(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['bottom']}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons
              name="person-outline"
              size={48}
              color="#1B1464"
            />
          </View>

          <Text style={styles.name}>
            Student
          </Text>

          <Text style={styles.subtitle}>
            {session?.user.email}
          </Text>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons
              name="information-circle-outline"
              size={22}
              color="#1B1464"
            />

            <View style={styles.infoContent}>
              <Text style={styles.label}>
                Application
              </Text>

              <Text style={styles.value}>
                TutorHub
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Ionicons
              name="phone-portrait-outline"
              size={22}
              color="#1B1464"
            />

            <View style={styles.infoContent}>
              <Text style={styles.label}>
                Version
              </Text>

              <Text style={styles.value}>
                1.0.0
              </Text>
            </View>
          </View>
        </View>

        {!!error && (
          <View style={styles.errorContainer}>
            <Ionicons
              name="alert-circle-outline"
              size={20}
              color="#DC2626"
            />

            <Text style={styles.errorText}>
              {error}
            </Text>
          </View>
        )}

        {!showConfirmation ? (
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && styles.pressed,
            ]}
            onPress={() => {
              setError('');
              setShowConfirmation(true);
            }}
          >
            <Ionicons
              name="log-out-outline"
              size={22}
              color="#DC2626"
            />

            <Text style={styles.logoutText}>
              Log Out
            </Text>
          </Pressable>
        ) : (
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>
              Log Out
            </Text>

            <Text style={styles.confirmMessage}>
              Are you sure you want to log out?
            </Text>

            <View style={styles.buttonRow}>
              <Pressable
                accessibilityRole="button"
                disabled={loading}
                style={({ pressed }) => [
                  styles.cancelButton,
                  pressed && styles.pressed,
                  loading && styles.disabled,
                ]}
                onPress={() =>
                  setShowConfirmation(false)
                }
              >
                <Text style={styles.cancelText}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityState={{
                  disabled: loading,
                  busy: loading,
                }}
                disabled={loading}
                style={({ pressed }) => [
                  styles.confirmButton,
                  pressed && styles.pressed,
                  loading && styles.disabled,
                ]}
                onPress={handleLogout}
              >
                {loading ? (
                  <ActivityIndicator
                    size="small"
                    color="#FFFFFF"
                  />
                ) : (
                  <Text style={styles.confirmText}>
                    Log Out
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F8',
  },

  content: {
    padding: 16,
    paddingBottom: 32,
  },

  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E8E7F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#17172E',
  },

  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },

  infoContent: {
    flex: 1,
    marginLeft: 14,
  },

  label: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#17172E',
  },

  divider: {
    height: 1,
    backgroundColor: '#E2E4EA',
    marginVertical: 8,
  },

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    minHeight: 52,
    marginTop: 20,
    gap: 8,
  },

  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#DC2626',
  },

  confirmCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  confirmTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#17172E',
    marginBottom: 8,
  },

  confirmMessage: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 20,
  },

  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },

  cancelButton: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
  },

  confirmButton: {
    flex: 1,
    backgroundColor: '#DC2626',
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  confirmText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    gap: 8,
  },

  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#DC2626',
  },

  pressed: {
    opacity: 0.8,
  },

  disabled: {
    opacity: 0.6,
  },
});