import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

// The user's own Groq key. It is kept apart from the other data and never leaves this device,
// except in requests to Groq. Phones encrypt it; browsers have no such storage, so on the web
// it is readable by anyone who uses the same browser profile.
const STORAGE_KEY = 'ruhiy-demo.ai-key'; // SecureStore allows only letters, digits, ".", "-", "_"

const storage =
  Platform.OS === 'web'
    ? {
        read: () => AsyncStorage.getItem(STORAGE_KEY),
        write: (key: string) => AsyncStorage.setItem(STORAGE_KEY, key),
        remove: () => AsyncStorage.removeItem(STORAGE_KEY),
      }
    : {
        read: () => SecureStore.getItemAsync(STORAGE_KEY),
        write: (key: string) => SecureStore.setItemAsync(STORAGE_KEY, key),
        remove: () => SecureStore.deleteItemAsync(STORAGE_KEY),
      };

let currentKey: string | null = null;
let isChanged = false; // a slow first read must not replace a key saved in the meantime
const listeners = new Set<() => void>();

function setCurrentKey(key: string | null) {
  currentKey = key;
  listeners.forEach((listener) => listener());
}

storage.read().then(
  (key) => {
    if (!isChanged && key) setCurrentKey(key);
  },
  () => {
    // An unreadable key counts as no key: the user can enter it again.
  },
);

export function getAiKey(): string | null {
  return currentKey;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAiKey(): string | null {
  return useSyncExternalStore(subscribe, getAiKey, getAiKey);
}

// Both reject if the device storage fails; the key in use then stays as it was.
export async function saveAiKey(key: string): Promise<void> {
  await storage.write(key);
  isChanged = true;
  setCurrentKey(key);
}

export async function deleteAiKey(): Promise<void> {
  await storage.remove();
  isChanged = true;
  setCurrentKey(null);
}
