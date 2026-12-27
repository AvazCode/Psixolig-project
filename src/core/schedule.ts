// Working hours and free time of a specialist. Everything here is a plain calculation,
// so it is covered by tests/schedule.test.mjs.

export type VisitFormat = 'clinic' | 'online';

export type Schedule = {
  workDays: number[]; // 0 is Sunday, like Date.getDay()
  startHour: number;
  endHour: number; // the last visit ends at this hour
  formats: VisitFormat[];
  closed: Record<string, string[]>; // YYYY-MM-DD -> times closed by the specialist
};

// `isDemoBusy` marks fictional specialists, whose calendar is filled with invented visits.
export type Calendar = { id: string; schedule: Schedule; isDemoBusy?: boolean };

export type TakenTime = { id: number; doctorId: string; day: string; time: string };

// busy: closed or booked by someone else. mine: this patient has a visit at that time.
export type SlotState = 'free' | 'busy' | 'mine';
export type Slot = { time: string; state: SlotState };
export type FreeTime = { day: string; time: string };

export const DAYS_OFFERED = 14;
const LUNCH_HOUR = 13;
const DEMO_BUSY_PERCENT = 55;

const WEEKDAYS = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];

// Monday first, as calendars are read in Uzbekistan.
export const WEEK = [1, 2, 3, 4, 5, 6, 0].map((day) => ({ day, label: WEEKDAYS[day] }));

export const DEFAULT_SCHEDULE: Schedule = {
  workDays: [1, 2, 3, 4, 5, 6],
  startHour: 9,
  endHour: 17,
  formats: ['clinic', 'online'],
  closed: {},
};

export function toDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function toDate(day: string, time = '00:00'): Date {
  const [year, month, date] = day.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(year, month - 1, date, hours, minutes);
}

function shiftDay(date: Date, days: number): string {
  return toDayKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
}

// Oldest first, ending with today.
export function getRecentDays(count: number, today: Date): string[] {
  return Array.from({ length: count }, (_, index) => shiftDay(today, index - count + 1));
}

// Starts with today.
export function getUpcomingDays(today: Date, count = DAYS_OFFERED): string[] {
  return Array.from({ length: count }, (_, index) => shiftDay(today, index));
}

export function formatWeekday(day: string): string {
  return WEEKDAYS[toDate(day).getDay()];
}

export function formatDay(day: string): string {
  const [, month, date] = day.split('-').map(Number);
  return `${formatWeekday(day)}, ${date}-${MONTHS[month - 1]}`;
}

// "Bugun" and "Ertaga" are easier to grasp than a date.
export function formatNearDay(day: string, now: Date): string {
  if (day === toDayKey(now)) return 'Bugun';
  if (day === shiftDay(now, 1)) return 'Ertaga';
  return formatDay(day);
}

export function formatTimeLeft(day: string, time: string, now: Date): string {
  const minutes = Math.max(0, Math.round((toDate(day, time).getTime() - now.getTime()) / 60_000));
  if (minutes < 60) return `${minutes} daqiqa qoldi`;
  const hours = Math.floor(minutes / 60);
  return hours < 48 ? `${hours} soat qoldi` : `${Math.floor(hours / 24)} kun qoldi`;
}

export function isPast(day: string, time: string, now: Date): boolean {
  return toDate(day, time).getTime() <= now.getTime();
}

// The same invented visits every time, so a time does not become free after a reload.
function isDemoVisit(doctorId: string, day: string, time: string): boolean {
  let hash = 7;
  for (const char of `${doctorId}|${day}|${time}`) {
    hash = (hash * 31 + char.charCodeAt(0)) % 1_000_003;
  }
  return hash % 100 < DEMO_BUSY_PERCENT;
}

export function isWorkDay(schedule: Schedule, day: string): boolean {
  return schedule.workDays.includes(toDate(day).getDay());
}

export function getWorkTimes(schedule: Schedule): string[] {
  const times: string[] = [];
  for (let hour = schedule.startHour; hour < schedule.endHour; hour += 1) {
    if (hour !== LUNCH_HOUR) times.push(`${String(hour).padStart(2, '0')}:00`);
  }
  return times;
}

// Times that have already passed are left out.
export function getSlots(calendar: Calendar, day: string, taken: TakenTime[], now: Date): Slot[] {
  const { id, schedule, isDemoBusy = false } = calendar;
  if (!isWorkDay(schedule, day)) return [];

  return getWorkTimes(schedule)
    .filter((time) => !isPast(day, time, now))
    .map((time) => {
      // One person cannot be at two visits at once, whoever the specialist is.
      if (taken.some((item) => item.day === day && item.time === time)) {
        return { time, state: 'mine' };
      }
      const isBusy =
        schedule.closed[day]?.includes(time) || (isDemoBusy && isDemoVisit(id, day, time));
      return { time, state: isBusy ? 'busy' : 'free' };
    });
}

export function getFreeTimes(
  calendar: Calendar,
  taken: TakenTime[],
  now: Date,
  limit = Infinity,
): FreeTime[] {
  const free: FreeTime[] = [];
  for (const day of getUpcomingDays(now)) {
    for (const slot of getSlots(calendar, day, taken, now)) {
      if (free.length >= limit) return free;
      if (slot.state === 'free') free.push({ day, time: slot.time });
    }
  }
  return free;
}
