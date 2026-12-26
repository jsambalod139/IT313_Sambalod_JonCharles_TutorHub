import { useMemo } from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  createStore,
  useStore,
} from 'zustand';

import {
  createJSONStorage,
  persist,
} from 'zustand/middleware';

type SavedProfile = {
  photo: string | null;
};

type ProfileState = SavedProfile & {
  setPhoto: (
    photo: string | null,
  ) => Promise<void>;
};

// Separate profile storage for each user.
export function createProfileStore(
  userId: string,
) {
  const name =
    'tutorhub:profile:v1:' + userId;

  const legacyKey =
    'tutorhub:avatar:' + userId;

  const storage =
    createJSONStorage<SavedProfile>(() => ({
      async getItem(key) {
        const current =
          await AsyncStorage.getItem(key);

        if (current !== null) {
          return current;
        }

        // Migrate photos from the previous storage.
        const photo =
          await AsyncStorage.getItem(legacyKey);

        if (!photo) {
          return null;
        }

        const migrated = JSON.stringify({
          state: {
            photo,
          },
          version: 1,
        });

        await AsyncStorage.setItem(
          key,
          migrated,
        );

        await AsyncStorage
          .removeItem(legacyKey)
          .catch(() => undefined);

        return migrated;
      },

      setItem: (key, value) =>
        AsyncStorage.setItem(key, value),

      removeItem: (key) =>
        AsyncStorage.removeItem(key),
    }));

  return createStore<ProfileState>()(
    persist(
      (set) => ({
        photo: null,

        setPhoto: async (
          photo: string | null,
        ) => {
          await set({
            photo,
          });
        },
      }),
      {
        name,

        storage,

        version: 1,

        partialize: (state) => ({
          photo: state.photo,
        }),

        skipHydration: true,

        merge: (saved, current) => ({
          ...current,

          photo:
            (saved as SavedProfile | undefined)
              ?.photo ?? null,
        }),
      },
    ),
  );
}

export function useProfileStore(
  userId: string,
) {
  const store = useMemo(
    () => createProfileStore(userId),
    [userId],
  );

  const photo = useStore(
    store,
    (state) => state.photo,
  );

  const setPhoto = useStore(
    store,
    (state) => state.setPhoto,
  );

  return {
    photo,
    setPhoto,
    persist: store.persist,
  };
}