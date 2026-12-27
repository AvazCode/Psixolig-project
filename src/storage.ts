import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Booking } from './booking';
import { ANSWER_OPTIONS } from './content';
import { EXAMPLE_CASES, type PatientCase } from './logic';

// DEMO ONLY: data is kept unencrypted on this device. Real health data needs a secure server.
const STORAGE_KEY = 'ruhiy-demo:v1';

export type SavedData = { cases: PatientCase[]; bookings: Booking[] };

export const INITIAL_DATA: SavedData = { cases: EXAMPLE_CASES, bookings: [] };

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function hasStrings(value: UnknownRecord, keys: string[]): boolean {
  return keys.every((key) => typeof value[key] === 'string');
}

function isCase(value: unknown): value is PatientCase {
  if (!isRecord(value) || !isRecord(value.test)) return false;
  const { test, answers, review } = value;
  const { questions } = test;
  return (
    typeof value.id === 'number' &&
    hasStrings(value, ['name', 'age', 'phone']) &&
    typeof value.hasCrisis === 'boolean' &&
    typeof value.isMine === 'boolean' &&
    hasStrings(test, ['id', 'title', 'crisisQuestion']) &&
    Array.isArray(questions) &&
    questions.every((item) => isRecord(item) && hasStrings(item, ['text', 'topic'])) &&
    Array.isArray(answers) &&
    answers.length === questions.length &&
    answers.every((answer) => ANSWER_OPTIONS[answer] !== undefined) &&
    (review === undefined ||
      (isRecord(review) && hasStrings(review, ['diagnosis', 'decision', 'message'])))
  );
}

function isBooking(value: unknown): value is Booking {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    hasStrings(value, ['doctorId', 'doctorName', 'time', 'name', 'phone']) &&
    typeof value.day === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.day)
  );
}

// Unreadable or damaged records are dropped, so they can never crash the app.
export async function loadData(): Promise<{ data: SavedData; hasProblem: boolean }> {
  try {
    const text = await AsyncStorage.getItem(STORAGE_KEY);
    if (text === null) return { data: INITIAL_DATA, hasProblem: false };

    const saved: unknown = JSON.parse(text);
    if (!isRecord(saved) || !Array.isArray(saved.cases) || !Array.isArray(saved.bookings)) {
      return { data: INITIAL_DATA, hasProblem: true };
    }
    const cases = saved.cases.filter(isCase);
    const bookings = saved.bookings.filter(isBooking);
    const hasProblem =
      cases.length !== saved.cases.length || bookings.length !== saved.bookings.length;
    return { data: { cases, bookings }, hasProblem };
  } catch {
    return { data: INITIAL_DATA, hasProblem: true };
  }
}

// Returns false if the data could not be written, for example when storage is full.
export async function saveData(data: SavedData): Promise<boolean> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export async function clearData(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing more can be done; the next successful save overwrites the old data.
  }
}
