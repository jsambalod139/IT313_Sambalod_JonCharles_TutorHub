import { useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { AuthStackParamList } from '@/navigation/types';

import FormField from '@/components/FormField';
import PrimaryButton from '@/components/PrimaryButton';

import { signUp } from '@/services/authApi';

type Props = NativeStackScreenProps<
  AuthStackParamList,
  'Register'
>;

export default function RegisterScreen({
  navigation,
}: Props) {
  const [email, setEmail] = useState('');

  const [password, setPassword] =
    useState('');

  const [confirmPassword, setConfirmPassword] =
    useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [emailError, setEmailError] =
    useState('');

  const [passwordError, setPasswordError] =
    useState('');

  const [confirmError, setConfirmError] =
    useState('');

  const [registerError, setRegisterError] =
    useState('');

  const [successMessage, setSuccessMessage] =
    useState('');

  async function handleRegister() {
    if (loading) {
      return;
    }

    setRegisterError('');
    setSuccessMessage('');

    const validEmail =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email.trim(),
      );

    const validPassword =
      password.length >= 6;

    const validConfirmPassword =
      confirmPassword.length > 0 &&
      password === confirmPassword;

    setEmailError(
      validEmail
        ? ''
        : 'Enter a valid email address.',
    );

    setPasswordError(
      validPassword
        ? ''
        : 'Password must be at least 6 characters.',
    );

    setConfirmError(
      validConfirmPassword
        ? ''
        : 'Passwords do not match.',
    );

    if (
      !validEmail ||
      !validPassword ||
      !validConfirmPassword
    ) {
      return;
    }

    try {
      setLoading(true);

      await signUp(email.trim(), password);

      setSuccessMessage(
        'Registration submitted. Check your email if confirmation is required, then log in.',
      );

      setPassword('');
      setConfirmPassword('');
    } catch {
      setRegisterError(
        'Unable to register. Check your information and internet connection.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.logo}>
              <Ionicons
                name="school"
                size={44}
                color="#FFFFFF"
              />
            </View>

            <Text style={styles.appName}>
              TutorHub
            </Text>

            <Text style={styles.subtitle}>
              Campus Peer Tutoring
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>
              Create Account
            </Text>

            <Text style={styles.description}>
              Register your student account.
            </Text>

            <FormField
              label="Email"
              placeholder="Enter your email"
              value={email}
              error={emailError}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              editable={!loading}
              onChangeText={(value) => {
                setEmail(value);
                setEmailError('');
                setRegisterError('');
                setSuccessMessage('');
              }}
            />

            <View style={styles.passwordContainer}>
              <FormField
                label="Password"
                placeholder="Enter your password"
                value={password}
                error={passwordError}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                editable={!loading}
                style={styles.passwordInput}
                onChangeText={(value) => {
                  setPassword(value);
                  setPasswordError('');
                  setConfirmError('');
                  setRegisterError('');
                  setSuccessMessage('');
                }}
              />

              <Pressable
                style={styles.eyeButton}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
                onPress={() =>
                  setShowPassword(!showPassword)
                }
              >
                <Ionicons
                  name={
                    showPassword
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={22}
                  color="#64748B"
                />
              </Pressable>
            </View>

            <View style={styles.passwordContainer}>
              <FormField
                label="Confirm Password"
                placeholder="Confirm your password"
                value={confirmPassword}
                error={confirmError}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                editable={!loading}
                style={styles.passwordInput}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  setConfirmError('');
                  setRegisterError('');
                  setSuccessMessage('');
                }}
                onSubmitEditing={handleRegister}
              />

              <Pressable
                style={styles.eyeButton}
                accessibilityRole="button"
                accessibilityLabel={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                onPress={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword,
                  )
                }
              >
                <Ionicons
                  name={
                    showConfirmPassword
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={22}
                  color="#64748B"
                />
              </Pressable>
            </View>

            {!!registerError && (
              <View style={styles.errorContainer}>
                <Ionicons
                  name="alert-circle-outline"
                  size={20}
                  color="#DC2626"
                />

                <Text style={styles.errorText}>
                  {registerError}
                </Text>
              </View>
            )}

            {!!successMessage && (
              <View style={styles.successContainer}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={20}
                  color="#16A34A"
                />

                <Text style={styles.successText}>
                  {successMessage}
                </Text>
              </View>
            )}

            <PrimaryButton
              title="Register"
              onPress={handleRegister}
              loading={loading}
              disabled={loading}
            />

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>
                Already have an account?
              </Text>

              <Pressable
                disabled={loading}
                onPress={() =>
                  navigation.navigate('Login')
                }
              >
                <Text style={styles.loginLink}>
                  Log In
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F8',
  },

  keyboard: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },

  header: {
    alignItems: 'center',
    marginBottom: 32,
  },

  logo: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: '#1B1464',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1B1464',
  },

  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E4EA',

    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: {
          width: 0,
          height: 4,
        },
      },

      android: {
        elevation: 3,
      },
    }),
  },

  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#17172E',
    marginBottom: 6,
  },

  description: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 24,
  },

  passwordContainer: {
    position: 'relative',
  },

  passwordInput: {
    paddingRight: 50,
  },

  eyeButton: {
    position: 'absolute',
    right: 4,
    top: 26,
    width: 44,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },

  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#DC2626',
    lineHeight: 19,
  },

  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },

  successText: {
    flex: 1,
    fontSize: 13,
    color: '#16A34A',
    lineHeight: 19,
  },

  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 22,
    gap: 6,
  },

  loginText: {
    fontSize: 14,
    color: '#64748B',
  },

  loginLink: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1B1464',
  },
});