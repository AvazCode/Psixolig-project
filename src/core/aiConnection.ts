import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { isConnection, type Connection } from './aiProviders';

// The user's own AI service and key. They are kept apart from the other data and the key is sent
// to that service only. Phones encrypt it; browsers have no such storage, so on the web it is
// readable by anyone who uses the same browser profile.
const STORAGE_KEY = 'ruhiy-demo.ai-key'; // SecureStore allows only letters, digits, ".", "-", "_"

const storage =
  Platform.OS === 'web'
    ? {
        read: () => AsyncStorage.getItem(STORAGE_KEY),
        write: (text: string) => AsyncStorage.setItem(STORAGE_KEY, text),
        remove: () => AsyncStorage.removeItem(STORAGE_KEY),
      }
    : {
        read: () => SecureStore.getItemAsync(STORAGE_KEY),
        write: (text: string) => SecureStore.setItemAsync(STORAGE_KEY, text),
        remove: () => SecureStore.deleteItemAsync(STORAGE_KEY),
      };

let current: Connection | null = null;
let isChanged = false; // a slow first read must not replace a key saved in the meantime
const listeners = new Set<() => void>();

function setCurrent(connection: Connection | null) {
  current = connection;
  listeners.forEach((listener) => listener());
}

async function loadConnection() {
  try {
    const saved: unknown = JSON.parse((await storage.read()) ?? 'null');
    if (!isChanged && isConnection(saved)) setCurrent(saved);
  } catch {
    // An unreadable key counts as no key: the user can enter it again.
  }
}

void loadConnection();

export function getOwnConnection(): Connection | null {
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useOwnConnection(): Connection | null {
  return useSyncExternalStore(subscribe, getOwnConnection, getOwnConnection);
}

// Both reject if the device storage fails; the connection in use then stays as it was.
export async function saveConnection(connection: Connection): Promise<void> {
  await storage.write(JSON.stringify(connection));
  isChanged = true;
  setCurrent(connection);
}

export async function deleteConnection(): Promise<void> {
  await storage.remove();
  isChanged = true;
  setCurrent(null);
}
