import AsyncStorage from '@react-native-async-storage/async-storage';

/** The only thing the app knows about saving. Swap the implementation here. */
export interface KeyValueStorage {
  read(key: string): Promise<string | null>;
  write(key: string, value: string): Promise<void>;
}

export const deviceStorage: KeyValueStorage = {
  read: (key) => AsyncStorage.getItem(key),
  write: (key, value) => AsyncStorage.setItem(key, value),
};
