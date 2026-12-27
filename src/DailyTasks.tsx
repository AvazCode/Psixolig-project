import { StyleSheet, Text, View } from 'react-native';
import { getRecentDays, toDayKey } from './booking';
import { COLORS, Option, ui } from './ui';

export type DoneTasks = Record<string, string[]>; // YYYY-MM-DD -> ids of finished tasks

const TASKS = [
  { id: 'walk', text: '10 daqiqa toza havoda yuring' },
  { id: 'water', text: 'Bir stakan suv iching' },
  { id: 'call', text: "Yaqin insoningizga qo'ng'iroq qiling" },
  { id: 'phone', text: "Yotishdan 30 daqiqa oldin telefonni chetga qo'ying" },
  { id: 'thanks', text: "Bugun yaxshi bo'lgan 3 ta narsani eslang" },
  { id: 'stretch', text: "5 daqiqa yengil cho'zilish mashqini qiling" },
  { id: 'tidy', text: "Ish joyingizdagi bitta burchakni tartibga keltiring" },
  { id: 'music', text: 'Yoqtirgan musiqangizni xotirjam tinglang' },
  { id: 'kind', text: 'Kimgadir iliq bir gap ayting' },
];
const TASKS_PER_DAY = 3;
const MAX_STREAK = 365;

// Everyone gets the same three tasks on the same date, and different ones the next day.
function getTasksFor(date: Date) {
  const dayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  const first = (dayNumber * TASKS_PER_DAY) % TASKS.length;
  return TASKS.slice(first, first + TASKS_PER_DAY);
}

// Days in a row with at least one finished task. Today counts only once something is done.
export function getStreak(done: DoneTasks, today = new Date()): number {
  const days = getRecentDays(MAX_STREAK, today).reverse();
  const hasDone = (day: string) => (done[day]?.length ?? 0) > 0;
  const start = hasDone(days[0]) ? 0 : 1;
  const end = days.findIndex((day, index) => index >= start && !hasDone(day));
  return (end === -1 ? days.length : end) - start;
}

type Props = { done: DoneTasks; onChange: (day: string, taskIds: string[]) => void };

export function DailyTasks({ done, onChange }: Props) {
  const now = new Date();
  const today = toDayKey(now);
  const tasks = getTasksFor(now);
  const doneToday = done[today] ?? [];
  const count = tasks.filter((task) => doneToday.includes(task.id)).length;
  const streak = getStreak(done, now);

  const toggle = (taskId: string) => {
    onChange(
      today,
      doneToday.includes(taskId)
        ? doneToday.filter((id) => id !== taskId)
        : [...doneToday, taskId],
    );
  };

  return (
    <View style={ui.card}>
      <View style={styles.header}>
        <View style={ui.flex}>
          <Text style={ui.heading}>Bugungi vazifalar</Text>
          <Text style={ui.muted}>Kichik qadamlar ham muhim. Ertaga yangilari chiqadi.</Text>
        </View>
        <View style={styles.streak}>
          <Text style={styles.streakValue}>{streak}</Text>
          <Text style={styles.streakLabel}>kun ketma-ket</Text>
        </View>
      </View>
      {tasks.map((task) => (
        <Option
          key={task.id}
          role="checkbox"
          label={task.text}
          selected={doneToday.includes(task.id)}
          onPress={() => toggle(task.id)}
        />
      ))}
      <View style={ui.progressTrack}>
        <View style={[ui.progressFill, { width: `${(count / tasks.length) * 100}%` }]} />
      </View>
      <Text style={ui.muted}>
        {count === tasks.length
          ? 'Barakalla! Bugungi hamma vazifa bajarildi.'
          : `${count} / ${tasks.length} bajarildi`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  streak: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
  },
  streakValue: { fontSize: 22, fontWeight: '700', color: COLORS.primary },
  streakLabel: { fontSize: 11, color: COLORS.primary },
});
