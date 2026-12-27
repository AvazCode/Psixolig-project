import { useEffect, useState } from 'react';
import type { Ad, AdDraft } from './ads';
import type { Bookable, BookingDraft, BookingStatus } from './booking';
import type { Profile, Test } from './content';
import { getNextId, type PatientCase, type Review } from './logic';
import type { Schedule } from './schedule';
import { INITIAL_DATA, loadData, saveData, type SavedData } from './storage';

export type CaseDraft = Omit<PatientCase, 'id' | 'isMine' | 'review'>;

type Update = (change: (current: SavedData) => Partial<SavedData>) => void;

function createPatientActions(update: Update) {
  return {
    submitCase: (draft: CaseDraft) =>
      update(({ cases }) => ({
        cases: [...cases, { ...draft, id: getNextId(cases), isMine: true }],
      })),

    // Moves the visit when `movedId` is given, otherwise adds a new one.
    saveBooking: (doctor: Bookable, draft: BookingDraft, movedId?: number) =>
      update(({ bookings }) => {
        const booking = {
          ...draft,
          doctorId: doctor.id,
          doctorName: doctor.name,
          // Nobody answers for the fictional specialists, so their visits are confirmed at once.
          status: doctor.isDemoBusy ? ('confirmed' as const) : ('pending' as const),
          id: movedId ?? getNextId(bookings),
        };
        return { bookings: [...bookings.filter((item) => item.id !== movedId), booking] };
      }),

    cancelBooking: (bookingId: number) =>
      update(({ bookings }) => ({ bookings: bookings.filter((item) => item.id !== bookingId) })),

    toggleFavourite: (specialistId: string) =>
      update(({ favourites }) => ({
        favourites: favourites.includes(specialistId)
          ? favourites.filter((id) => id !== specialistId)
          : [...favourites, specialistId],
      })),

    selectMood: (day: string, value: number) =>
      update(({ moods }) => ({ moods: { ...moods, [day]: value } })),

    changeTasks: (day: string, taskIds: string[]) =>
      update(({ doneTasks }) => ({ doneTasks: { ...doneTasks, [day]: taskIds } })),

    // Removes only what this patient entered; the psychiatrist's tests and adverts stay.
    deletePatientData: () =>
      update(({ cases }) => ({
        cases: cases.filter((item) => !item.isMine),
        bookings: [],
        favourites: [],
        moods: {},
        doneTasks: {},
      })),
  };
}

function createDoctorActions(update: Update) {
  const updateAd = (adId: number, change: (ad: Ad) => Partial<Ad>) =>
    update(({ ads }) => ({
      ads: ads.map((ad) => (ad.id === adId ? { ...ad, ...change(ad) } : ad)),
    }));

  return {
    saveReview: (caseId: number, review: Review) =>
      update(({ cases }) => ({
        cases: cases.map((item) => (item.id === caseId ? { ...item, review } : item)),
      })),

    setBookingStatus: (bookingId: number, status: BookingStatus) =>
      update(({ bookings }) => ({
        bookings: bookings.map((item) => (item.id === bookingId ? { ...item, status } : item)),
      })),

    changeSchedule: (change: Partial<Schedule>) =>
      update(({ schedule }) => ({ schedule: { ...schedule, ...change } })),

    saveTest: (test: Test) =>
      update(({ tests }) => ({
        tests: tests.some((item) => item.id === test.id)
          ? tests.map((item) => (item.id === test.id ? test : item))
          : [...tests, test],
      })),
    deleteTest: (testId: string) =>
      update(({ tests }) => ({ tests: tests.filter((item) => item.id !== testId) })),

    saveAd: (draft: AdDraft, adId: number | null) => {
      if (adId !== null) return updateAd(adId, () => draft);
      update(({ ads }) => ({
        ads: [...ads, { ...draft, id: getNextId(ads), isActive: true, views: 0, clicks: 0 }],
      }));
    },
    toggleAd: (adId: number) => updateAd(adId, (ad) => ({ isActive: !ad.isActive })),
    deleteAd: (adId: number) => update(({ ads }) => ({ ads: ads.filter((ad) => ad.id !== adId) })),
    countAdView: (adId: number) => updateAd(adId, (ad) => ({ views: ad.views + 1 })),
    countAdClick: (adId: number) => updateAd(adId, (ad) => ({ clicks: ad.clicks + 1 })),

    saveProfile: (profile: Profile) => update(() => ({ profile })),
    resetAll: () => update(() => INITIAL_DATA),
  };
}

export type PatientActions = ReturnType<typeof createPatientActions>;
export type DoctorActions = ReturnType<typeof createDoctorActions>;

// Keeps all data of the demo in memory and writes every change to this device.
export function useAppData() {
  const [data, setData] = useState<SavedData | null>(null); // null until loaded
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    loadData().then((result) => {
      setData(result.data);
      if (result.hasProblem) setNotice("Saqlangan ma'lumotlarning bir qismi o'qilmadi.");
    });
  }, []);

  useEffect(() => {
    if (!data) return;
    saveData(data).then((isSaved) => {
      if (!isSaved) setNotice("Ma'lumot saqlanmadi: sahifa yopilsa, o'chib ketadi.");
    });
  }, [data]);

  // Always works on the latest data, so several changes in a row cannot overwrite each other.
  const update: Update = (change) => {
    setData((current) => current && { ...current, ...change(current) });
  };

  return {
    data,
    notice,
    dismissNotice: () => setNotice(null),
    patientActions: createPatientActions(update),
    doctorActions: createDoctorActions(update),
  };
}
