export type Bookable = { id: string; name: string; role: string };

export type Booking = {
  id: number;
  doctorId: string;
  doctorName: string;
  day: string; // YYYY-MM-DD
  time: string; // HH:MM
  name: string;
  phone: string;
};

export const TIME_SLOTS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];

const DAYS_OFFERED = 6;
const SUNDAY = 0;
const WEEKDAYS = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];

export function toDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// The next working days, starting tomorrow, without Sundays.
export function getAvailableDays(today = new Date()): string[] {
  const days: string[] = [];
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  while (days.length < DAYS_OFFERED) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== SUNDAY) days.push(toDayKey(date));
  }
  return days;
}

export function getRecentDays(count: number, today = new Date()): string[] {
  return Array.from({ length: count }, (_, index) =>
    toDayKey(
      new Date(today.getFullYear(), today.getMonth(), today.getDate() - (count - 1 - index)),
    ),
  );
}

export function formatWeekday(dayKey: string): string {
  const [year, month, day] = dayKey.split('-').map(Number);
  return WEEKDAYS[new Date(year, month - 1, day).getDay()];
}

export function formatDay(dayKey: string): string {
  const [, month, day] = dayKey.split('-').map(Number);
  return `${formatWeekday(dayKey)}, ${day}-${MONTHS[month - 1]}`;
}

// One person cannot be at two appointments at once, whoever the specialist is.
export function isSlotTaken(bookings: Booking[], day: string, time: string): boolean {
  return bookings.some((item) => item.day === day && item.time === time);
}
