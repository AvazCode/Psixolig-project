import type { Ad } from './ads';
import type { Profile } from './content';
import {
  DEFAULT_SCHEDULE,
  isPast,
  toDate,
  type Calendar,
  type Schedule,
  type VisitFormat,
} from './schedule';
import { SPECIALISTS } from './specialists';

export type BookingStatus = 'pending' | 'confirmed' | 'declined';

export type Booking = {
  id: number;
  doctorId: string;
  doctorName: string;
  day: string; // YYYY-MM-DD
  time: string; // HH:MM
  format: VisitFormat;
  name: string;
  phone: string;
  note: string; // empty when not given
  status: BookingStatus;
};

// Anyone a patient can book: the owner, a specialist from the list or an advertiser.
export type Bookable = Calendar & {
  name: string;
  role: string;
  price: number; // so'm, 0 when not stated
};

// What the booking page starts with.
export type BookingRequest = {
  doctorId: string;
  day?: string;
  time?: string;
  movedBookingId?: number; // set when an existing visit is moved to another time
};

export type BookingDraft = Pick<Booking, 'day' | 'time' | 'format' | 'name' | 'phone' | 'note'>;

export const FORMAT_LABELS: Record<VisitFormat, string> = {
  clinic: 'Klinikada',
  online: 'Onlayn',
};

export const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Tasdiq kutilmoqda',
  confirmed: 'Tasdiqlangan',
  declined: 'Rad etilgan',
};

export function getAdDoctorId(ad: Ad): string {
  return `ad-${ad.id}`;
}

type Sources = { profile: Profile; schedule: Schedule; ads: Ad[] };

// Returns null when the specialist no longer exists, for example a deleted advert.
export function findBookable(doctorId: string, sources: Sources): Bookable | null {
  const { profile, schedule, ads } = sources;
  if (doctorId === profile.id) return { ...profile, schedule };

  const ad = ads.find((item) => getAdDoctorId(item) === doctorId);
  if (ad) {
    return {
      id: doctorId,
      name: ad.advertiser,
      role: ad.specialty,
      price: 0,
      schedule: DEFAULT_SCHEDULE,
    };
  }
  return SPECIALISTS.find((item) => item.id === doctorId) ?? null;
}

// Declined visits no longer hold their time.
export function getActiveBookings(bookings: Booking[]): Booking[] {
  return bookings.filter((item) => item.status !== 'declined');
}

// A declined time is offered again, so by now another visit may hold it.
export function isTimeTaken(booking: Booking, bookings: Booking[]): boolean {
  return getActiveBookings(bookings).some(
    (item) => item.id !== booking.id && item.day === booking.day && item.time === booking.time,
  );
}

export function splitByTime(bookings: Booking[], now: Date) {
  const sorted = [...bookings].sort(
    (a, b) => toDate(a.day, a.time).getTime() - toDate(b.day, b.time).getTime(),
  );
  return {
    upcoming: sorted.filter((item) => !isPast(item.day, item.time, now)),
    past: sorted.filter((item) => isPast(item.day, item.time, now)).reverse(),
  };
}
