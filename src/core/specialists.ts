import type { Schedule, VisitFormat } from './schedule';

export type Specialist = {
  id: string;
  name: string;
  role: string;
  city: string;
  about: string;
  rating: number;
  reviews: number;
  years: number; // experience
  price: number; // so'm per visit
  isAd: boolean;
  isDemoBusy: true;
  schedule: Schedule;
};

export const ALL_SPECIALISTS = 'Barchasi';
export const CHILD_SPECIALIST = 'Bolalar psixiatri';
export const SPECIALTIES = ['Psixiatr', 'Psixoterapevt', CHILD_SPECIALIST];

function createSchedule(
  workDays: number[],
  startHour: number,
  endHour: number,
  formats: VisitFormat[],
): Schedule {
  return { workDays, startHour, endHour, formats, closed: {} };
}

// Fictional specialists, ratings, prices and calendars, for the demo only.
export const SPECIALISTS: Specialist[] = [
  {
    id: 's1',
    name: 'Demo mutaxassis A',
    role: 'Psixoterapevt',
    city: 'Toshkent',
    about: 'Xavotir, stress va munosabatlar mavzusida suhbat olib boradi.',
    rating: 4.9,
    reviews: 128,
    years: 12,
    price: 250_000,
    isAd: true,
    isDemoBusy: true,
    schedule: createSchedule([1, 2, 3, 4, 5], 10, 19, ['clinic', 'online']),
  },
  {
    id: 's2',
    name: 'Demo mutaxassis B',
    role: 'Psixiatr',
    city: 'Samarqand',
    about: 'Kattalar qabuli: kayfiyat, uyqu va xavotir muammolari.',
    rating: 4.8,
    reviews: 94,
    years: 15,
    price: 200_000,
    isAd: false,
    isDemoBusy: true,
    schedule: createSchedule([1, 2, 3, 4, 5, 6], 9, 16, ['clinic']),
  },
  {
    id: 's3',
    name: 'Demo mutaxassis C',
    role: CHILD_SPECIALIST,
    city: 'Toshkent',
    about: "Bolalar va o'smirlar bilan ishlaydi, ota-onalarga maslahat beradi.",
    rating: 4.7,
    reviews: 76,
    years: 9,
    price: 220_000,
    isAd: false,
    isDemoBusy: true,
    schedule: createSchedule([1, 3, 5, 6], 9, 17, ['clinic', 'online']),
  },
  {
    id: 's4',
    name: 'Demo mutaxassis D',
    role: 'Psixoterapevt',
    city: "Farg'ona",
    about: "Charchoq va ish bilan bog'liq stress mavzusida ishlaydi.",
    rating: 4.5,
    reviews: 41,
    years: 6,
    price: 150_000,
    isAd: false,
    isDemoBusy: true,
    schedule: createSchedule([2, 4, 6, 0], 12, 20, ['online']),
  },
  {
    id: 's5',
    name: 'Demo mutaxassis E',
    role: 'Psixiatr',
    city: 'Toshkent',
    about: 'Kechki qabul: ishdan keyin kelish qulay.',
    rating: 4.6,
    reviews: 58,
    years: 11,
    price: 300_000,
    isAd: false,
    isDemoBusy: true,
    schedule: createSchedule([1, 2, 4, 5, 0], 14, 21, ['clinic', 'online']),
  },
  {
    id: 's6',
    name: 'Demo mutaxassis F',
    role: CHILD_SPECIALIST,
    city: 'Buxoro',
    about: "Maktab yoshidagi bolalar: diqqat, qo'rquv va uyqu mavzulari.",
    rating: 4.4,
    reviews: 33,
    years: 7,
    price: 180_000,
    isAd: false,
    isDemoBusy: true,
    schedule: createSchedule([2, 3, 4, 6], 9, 15, ['online']),
  },
];
