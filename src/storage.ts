import AsyncStorage from '@react-native-async-storage/async-storage';
import { EXAMPLE_ADS, PLACEMENTS, type Ad } from './ads';
import type { Booking } from './booking';
import { ANSWER_OPTIONS, FEATURED_DOCTOR, TESTS, type Profile, type Test } from './content';
import type { DoneTasks } from './DailyTasks';
import { EXAMPLE_CASES, type PatientCase } from './logic';
import { MOOD_LEVELS, type Moods } from './MoodDiary';

// DEMO ONLY: data is kept unencrypted on this device. Real health data needs a secure server.
const STORAGE_KEY = 'ruhiy-demo:v1';

export type SavedData = {
  cases: PatientCase[];
  bookings: Booking[];
  tests: Test[];
  ads: Ad[];
  profile: Profile;
  moods: Moods;
  doneTasks: DoneTasks;
};

export const INITIAL_DATA: SavedData = {
  cases: EXAMPLE_CASES,
  bookings: [],
  tests: TESTS,
  ads: EXAMPLE_ADS,
  profile: FEATURED_DOCTOR,
  moods: {},
  doneTasks: {},
};

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function hasStrings(value: UnknownRecord, keys: string[]): boolean {
  return keys.every((key) => typeof value[key] === 'string');
}

function isTest(value: unknown): value is Test {
  return (
    isRecord(value) &&
    hasStrings(value, ['id', 'title', 'description', 'crisisQuestion']) &&
    Array.isArray(value.questions) &&
    value.questions.length > 0 &&
    value.questions.every((item) => isRecord(item) && hasStrings(item, ['text', 'topic']))
  );
}

function isAd(value: unknown): value is Ad {
  return (
    isRecord(value) &&
    hasStrings(value, ['advertiser', 'specialty', 'city', 'phone', 'text']) &&
    ['id', 'monthlyFee', 'views', 'clicks'].every((key) => Number.isFinite(value[key])) &&
    typeof value.isActive === 'boolean' &&
    PLACEMENTS.some((item) => item.id === value.placement)
  );
}

function isProfile(value: unknown): value is Profile {
  return isRecord(value) && hasStrings(value, ['id', 'name', 'role', 'details']);
}

function isCase(value: unknown): value is PatientCase {
  if (!isRecord(value) || !isTest(value.test)) return false;
  const { test, answers, review } = value;
  return (
    typeof value.id === 'number' &&
    hasStrings(value, ['name', 'age', 'phone']) &&
    typeof value.hasCrisis === 'boolean' &&
    typeof value.isMine === 'boolean' &&
    Array.isArray(answers) &&
    answers.length === test.questions.length &&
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

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

function readDoneTasks(value: unknown): DoneTasks {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string[]] =>
        DAY_KEY.test(entry[0]) &&
        Array.isArray(entry[1]) &&
        entry[1].every((id) => typeof id === 'string'),
    ),
  );
}

function readMoods(value: unknown): Moods {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, number] =>
        DAY_KEY.test(entry[0]) && MOOD_LEVELS.some((level) => level.value === entry[1]),
    ),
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
    // Data saved by an earlier version has no tests, adverts or profile yet.
    const savedTests = Array.isArray(saved.tests) ? saved.tests : INITIAL_DATA.tests;
    const savedAds = Array.isArray(saved.ads) ? saved.ads : INITIAL_DATA.ads;
    const data: SavedData = {
      cases: saved.cases.filter(isCase),
      bookings: saved.bookings.filter(isBooking),
      tests: savedTests.filter(isTest),
      ads: savedAds.filter(isAd),
      profile: isProfile(saved.profile) ? saved.profile : INITIAL_DATA.profile,
      moods: readMoods(saved.moods),
      doneTasks: readDoneTasks(saved.doneTasks),
    };
    const hasProblem =
      data.cases.length !== saved.cases.length ||
      data.bookings.length !== saved.bookings.length ||
      data.tests.length !== savedTests.length ||
      data.ads.length !== savedAds.length;
    return { data, hasProblem };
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
