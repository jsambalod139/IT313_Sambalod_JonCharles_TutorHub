import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import {
  ImageManipulator,
  SaveFormat,
} from 'expo-image-manipulator';

import {
  getCameraPermissionsAsync,
} from 'expo-image-picker';

import { useAuth } from '@/context/AuthContext';

import { signOut } from '@/services/authApi';

import {
  pickProfileImage,
  takeProfilePhoto,
} from '@/services/device';

import {
  useProfileStore,
} from '@/store/useProfileStore';

const primary = '#1B1464';
const red = '#DC2626';

// Crop and compress the selected profile photo.
async function makeAvatar(
  uri: string,
): Promise<string> {
  const source = await ImageManipulator
    .manipulate(uri)
    .renderAsync();

  const size = Math.min(
    source.width,
    source.height,
  );

  const square = await ImageManipulator
    .manipulate(source)
    .crop({
      originX: Math.floor(
        (source.width - size) / 2,
      ),

      originY: Math.floor(
        (source.height - size) / 2,
      ),

      width: size,
      height: size,
    })
    .resize({
      width: 256,
      height: 256,
    })
    .renderAsync();

  const result = await square.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.8,
    base64: true,
  });

  if (!result.base64) {
    throw new Error('Photo conversion failed.');
  }

  return 'data:image/jpeg;base64,' + result.base64;
}

export default function ProfileScreen() {
  const { session } = useAuth();

  if (!session) {
    return null;
  }

  return (
    <StudentProfile
      key={session.user.id}
      userId={session.user.id}
      email={session.user.email ?? ''}
    />
  );
}

type ProfileProps = {
  userId: string;
  email: string;
};

function StudentProfile({
  userId,
  email,
}: ProfileProps) {
  // Zustand persisted profile store.
  const {
    photo,
    setPhoto,
    persist,
  } = useProfileStore(userId);

  const [busy, setBusy] = useState<
    'load' | 'photo' | 'logout' | null
  >('load');

  const [confirmLogout, setConfirmLogout] =
    useState(false);

  const [blocked, setBlocked] =
    useState(false);

  const [error, setError] =
    useState('');

  const disabled = busy !== null;

  // Restore the saved profile photo.
  useEffect(() => {
    let active = true;

    async function loadPhoto() {
      try {
        await persist.rehydrate();

        if (!persist.hasHydrated()) {
          throw new Error(
            'Profile storage unavailable.',
          );
        }
      } catch {
        if (active) {
          setError(
            'Unable to load your profile photo.',
          );
        }
      } finally {
        if (active) {
          setBusy(null);
        }
      }
    }

    void loadPhoto();

    return () => {
      active = false;
    };
  }, [persist]);

  // Handle camera, gallery and photo removal.
  async function changePhoto(
    action: 'camera' | 'gallery' | 'remove',
  ) {
    if (disabled) {
      return;
    }

    setError('');
    setBlocked(false);
    setConfirmLogout(false);

    if (
      Platform.OS !== 'web' ||
      action === 'remove'
    ) {
      setBusy('photo');
    }

    try {
      if (action === 'remove') {
        await setPhoto(null);

        return;
      }

      const uri =
        action === 'camera'
          ? await takeProfilePhoto()
          : await pickProfileImage();

      if (!uri) {
        return;
      }

      setBusy('photo');

      const avatar = await makeAvatar(uri);

      await setPhoto(avatar);
    } catch {
      // Restore the previously saved photo
      // if the storage operation fails.
      try {
        await persist.rehydrate();
      } catch {
        // Keep the original operation error.
      }

      if (
        action === 'camera' &&
        Platform.OS !== 'web'
      ) {
        const permission =
          await getCameraPermissionsAsync()
            .catch(() => null);

        if (permission && !permission.granted) {
          setBlocked(!permission.canAskAgain);

          setError(
            permission.canAskAgain
              ? 'Allow camera access to take a photo, or choose one from your gallery.'
              : 'Camera access is blocked. Enable it in your device settings.',
          );

          return;
        }
      }

      setError(
        action === 'remove'
          ? 'Unable to remove your photo. Please try again.'
          : 'Unable to update your photo. Try another image or check your permissions.',
      );
    } finally {
      setBusy(null);
    }
  }

  // Handle account logout.
  async function handleLogout() {
    if (disabled) {
      return;
    }

    setBusy('logout');
    setError('');

    try {
      await signOut();
    } catch {
      setError(
        'Unable to log out. Please try again.',
      );

      setConfirmLogout(false);
    } finally {
      setBusy(null);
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
        {/* Profile Card */}
        <View style={[styles.card, styles.profile]}>
          <View style={styles.avatar}>
            {busy === 'load' || busy === 'photo' ? (
              <ActivityIndicator
                color={primary}
              />
            ) : photo ? (
              <Image
                source={{ uri: photo }}
                style={styles.image}
                accessibilityLabel="Profile photo"
                resizeMode="cover"
              />
            ) : (
              <Ionicons
                name="person-outline"
                size={48}
                color={primary}
              />
            )}
          </View>

          <Text style={styles.name}>
            Student
          </Text>

          <Text style={styles.subtitle}>
            TutorHub Student Account
          </Text>

          {/* Photo Actions */}
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              style={({ pressed }) => [
                styles.photoButton,
                (pressed || disabled) &&
                  styles.dim,
              ]}
              onPress={() =>
                changePhoto('camera')
              }
            >
              <Ionicons
                name="camera-outline"
                size={20}
                color={primary}
              />

              <Text style={styles.actionText}>
                Take Photo
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              style={({ pressed }) => [
                styles.photoButton,
                (pressed || disabled) &&
                  styles.dim,
              ]}
              onPress={() =>
                changePhoto('gallery')
              }
            >
              <Ionicons
                name="images-outline"
                size={20}
                color={primary}
              />

              <Text style={styles.actionText}>
                Choose Photo
              </Text>
            </Pressable>
          </View>

          {/* Remove Profile Photo */}
          {photo && (
            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              style={styles.link}
              onPress={() =>
                changePhoto('remove')
              }
            >
              <Text
                style={[
                  styles.actionText,
                  { color: red },
                ]}
              >
                Remove Photo
              </Text>
            </Pressable>
          )}
        </View>

        {/* Error Handling */}
        {!!error && (
          <View style={styles.errorBox}>
            <Text
              accessibilityRole="alert"
              style={styles.errorText}
            >
              {error}
            </Text>

            {blocked && (
              <Pressable
                accessibilityRole="button"
                style={styles.link}
                onPress={() => {
                  Linking.openSettings().catch(
                    () =>
                      setError(
                        'Open your phone settings and allow camera access for this app.',
                      ),
                  );
                }}
              >
                <Text style={styles.actionText}>
                  Open Settings
                </Text>
              </Pressable>
            )}
          </View>
        )}

        {/* Account Information */}
        <View style={[styles.card, styles.info]}>
          {/* Student Role */}
          <View style={styles.infoRow}>
            <Ionicons
              name="school-outline"
              size={22}
              color={primary}
            />

            <View style={styles.infoContent}>
              <Text style={styles.label}>
                Role
              </Text>

              <Text style={styles.value}>
                Student
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Authenticated User Email */}
          <View style={styles.infoRow}>
            <Ionicons
              name="mail-outline"
              size={22}
              color={primary}
            />

            <View style={styles.infoContent}>
              <Text style={styles.label}>
                Email
              </Text>

              <Text style={styles.value}>
                {email}
              </Text>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        {!confirmLogout ? (
          <Pressable
            accessibilityRole="button"
            disabled={disabled}
            style={({ pressed }) => [
              styles.logout,
              (pressed || disabled) &&
                styles.dim,
            ]}
            onPress={() => {
              setError('');
              setBlocked(false);
              setConfirmLogout(true);
            }}
          >
            <Ionicons
              name="log-out-outline"
              size={22}
              color={red}
            />

            <Text style={styles.logoutText}>
              Log Out
            </Text>
          </Pressable>
        ) : (
          <View
            style={[
              styles.card,
              styles.confirm,
            ]}
          >
            <Text style={styles.confirmTitle}>
              Log Out
            </Text>

            <Text style={styles.message}>
              Are you sure you want to log out?
            </Text>

            <View style={styles.row}>
              <Pressable
                accessibilityRole="button"
                disabled={disabled}
                style={({ pressed }) => [
                  styles.button,
                  (pressed || disabled) &&
                    styles.dim,
                ]}
                onPress={() =>
                  setConfirmLogout(false)
                }
              >
                <Text style={styles.cancelText}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Confirm log out"
                accessibilityState={{
                  disabled,
                  busy: busy === 'logout',
                }}
                disabled={disabled}
                style={({ pressed }) => [
                  styles.button,
                  styles.confirmButton,
                  (pressed || disabled) &&
                    styles.dim,
                ]}
                onPress={handleLogout}
              >
                {busy === 'logout' ? (
                  <ActivityIndicator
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

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E4EA',
  },

  profile: {
    padding: 24,
    alignItems: 'center',
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: 'hidden',
    backgroundColor: '#E8E7F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  image: {
    width: 100,
    height: 100,
    borderRadius: 50,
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

  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 20,
    gap: 10,
  },

  photoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8E7F5',
    borderRadius: 12,
    minHeight: 46,
    paddingHorizontal: 12,
    gap: 6,
  },

  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: primary,
  },

  link: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },

  info: {
    padding: 16,
    marginTop: 16,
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

  logout: {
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
    color: red,
  },

  confirm: {
    padding: 20,
    marginTop: 20,
  },

  confirmTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#17172E',
    marginBottom: 8,
  },

  message: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 20,
  },

  row: {
    flexDirection: 'row',
    gap: 12,
  },

  button: {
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
    backgroundColor: red,
  },

  confirmText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  errorBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },

  errorText: {
    fontSize: 13,
    color: red,
    lineHeight: 19,
  },

  dim: {
    opacity: 0.6,
  },
});