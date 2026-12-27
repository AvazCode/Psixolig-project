import { getRecentDays, toDate } from './schedule';

export type Moods = Record<string, number>; // YYYY-MM-DD -> 1 (worst) to 5 (best)
export type DoneTasks = Record<string, string[]>; // YYYY-MM-DD -> ids of finished tasks

export const MOOD_LEVELS = [
  { value: 1, icon: '😞', label: 'Juda yomon', color: '#C9682F' },
  { value: 2, icon: '🙁', label: 'Yomon', color: '#E3A673' },
  { value: 3, icon: '😐', label: "O'rtacha", color: '#CFDCC0' },
  { value: 4, icon: '🙂', label: 'Yaxshi', color: '#7DBB98' },
  { value: 5, icon: '😄', label: "A'lo", color: '#1F6F4A' },
];

const TASKS = [
  { id: 'walk', text: '10 daqiqa toza havoda yuring' },
  { id: 'water', text: 'Bir stakan suv iching' },
  { id: 'call', text: "Yaqin insoningizga qo'ng'iroq qiling" },
  { id: 'phone', text: "Yotishdan 30 daqiqa oldin telefonni chetga qo'ying" },
  { id: 'thanks', text: "Bugun yaxshi bo'lgan 3 ta narsani eslang" },
  { id: 'stretch', text: "5 daqiqa yengil cho'zilish mashqini qiling" },
  { id: 'tidy', text: 'Ish joyingizdagi bitta burchakni tartibga keltiring' },
  { id: 'music', text: 'Yoqtirgan musiqangizni xotirjam tinglang' },
  { id: 'kind', text: 'Kimgadir iliq bir gap ayting' },
];
export const TASKS_PER_DAY = 3;
const MAX_STREAK = 365;
const DAY_MS = 86_400_000;

// Everyone gets the same three tasks on the same date, and different ones the next day.
export function getTasksFor(date: Date) {
  const dayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS,
  );
  const first = (dayNumber * TASKS_PER_DAY) % TASKS.length;
  return TASKS.slice(first, first + TASKS_PER_DAY);
}

// Days in a row with at least one finished task. Today counts only once something is done.
export function getStreak(done: DoneTasks, today: Date): number {
  const days = getRecentDays(MAX_STREAK, today).reverse();
  const hasDone = (day: string) => (done[day]?.length ?? 0) > 0;
  const start = hasDone(days[0]) ? 0 : 1;
  const end = days.findIndex((day, index) => index >= start && !hasDone(day));
  return (end === -1 ? days.length : end) - start;
}

// Whole weeks from Monday, ending with the current one. Days after today are included.
export function getCalendarDays(weeks: number, today: Date): string[] {
  const daysUntilSunday = (7 - today.getDay()) % 7;
  const sunday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + daysUntilSunday);
  return getRecentDays(weeks * 7, sunday);
}

export type Achievement = { id: string; icon: string; title: string; goal: number; value: number };

type Progress = { moods: Moods; done: DoneTasks; testsSent: number; visits: number };

export function getAchievements({ moods, done, testsSent, visits }: Progress): Achievement[] {
  const moodDays = Object.keys(moods).length;
  const tasks = Object.values(done).reduce((sum, ids) => sum + ids.length, 0);
  return [
    { id: 'first-mood', icon: '🌱', title: 'Birinchi belgi', goal: 1, value: moodDays },
    { id: 'week', icon: '📅', title: '7 kun kundalik', goal: 7, value: moodDays },
    { id: 'tasks', icon: '✅', title: '10 ta vazifa', goal: 10, value: tasks },
    { id: 'streak', icon: '🔥', title: '3 kun ketma-ket', goal: 3, value: getBestStreak(done) },
    { id: 'sent', icon: '📨', title: 'Ariza yuborildi', goal: 1, value: testsSent },
    { id: 'visit', icon: '🤝', title: 'Qabulga yozildi', goal: 1, value: visits },
  ];
}

// An achievement stays earned after the current streak ends.
function getBestStreak(done: DoneTasks): number {
  const days = Object.keys(done).filter((day) => done[day].length > 0);
  return Math.max(0, ...days.map((day) => getStreak(done, toDate(day))));
}
