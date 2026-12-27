import { StyleSheet, Text, View } from 'react-native';
import { toDayKey } from '../core/schedule';
import { getStreak, getTasksFor, type DoneTasks } from '../core/wellness';
import { COLORS, Option, ui } from '../components/ui';

type Props = { done: DoneTasks; now: Date; onChange: (day: string, taskIds: string[]) => void };

export function DailyTasks({ done, now, onChange }: Props) {
  const today = toDayKey(now);
  const tasks = getTasksFor(now);
  const doneToday = done[today] ?? [];
  const count = tasks.filter((task) => doneToday.includes(task.id)).length;
  const streak = getStreak(done, now);

  const toggle = (taskId: string) => {
    onChange(
      today,
      doneToday.includes(taskId) ? doneToday.filter((id) => id !== taskId) : [...doneToday, taskId],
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
