import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getRecentDays, formatWeekday, toDayKey } from './booking';
import { Button, COLORS, ui } from './ui';

export type Moods = Record<string, number>; // YYYY-MM-DD -> 1 (worst) to 5 (best)

export const MOOD_LEVELS = [
  { value: 1, icon: '😞', label: 'Juda yomon' },
  { value: 2, icon: '🙁', label: 'Yomon' },
  { value: 3, icon: '😐', label: "O'rtacha" },
  { value: 4, icon: '🙂', label: 'Yaxshi' },
  { value: 5, icon: '😄', label: "A'lo" },
];

const DAYS_SHOWN = 7;
const LOW_MOOD = 2;
const LOW_DAYS_FOR_HINT = 3;

type Props = { moods: Moods; onSelect: (day: string, value: number) => void; onTakeTest: () => void };

export function MoodDiary({ moods, onSelect, onTakeTest }: Props) {
  const today = toDayKey(new Date());
  const days = getRecentDays(DAYS_SHOWN);
  const lowDays = days.filter((day) => moods[day] !== undefined && moods[day] <= LOW_MOOD).length;

  return (
    <View style={ui.card}>
      <Text style={ui.heading}>Kayfiyat kundaligi</Text>
      <Text style={ui.muted}>Bugun kayfiyatingiz qanday? Har kuni bir marta belgilang.</Text>
      <View style={styles.levels}>
        {MOOD_LEVELS.map((level) => {
          const isSelected = moods[today] === level.value;
          return (
            <Pressable
              key={level.value}
              accessibilityRole="radio"
              aria-checked={isSelected}
              accessibilityLabel={level.label}
              onPress={() => onSelect(today, level.value)}
              style={[styles.level, isSelected && ui.optionSelected]}
            >
              <Text style={styles.icon}>{level.icon}</Text>
              <Text style={[styles.label, isSelected && ui.optionTextSelected]}>{level.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.chart}>
        {days.map((day) => {
          const value = moods[day] ?? 0;
          const height = `${(value / MOOD_LEVELS.length) * 100}%` as const;
          return (
            <View key={day} style={styles.day}>
              <View style={styles.track}>
                <View style={[styles.bar, { height }, value <= LOW_MOOD && styles.barLow]} />
              </View>
              <Text style={[styles.label, day === today && ui.optionTextSelected]}>
                {day === today ? 'Bugun' : formatWeekday(day)}
              </Text>
            </View>
          );
        })}
      </View>
      {lowDays >= LOW_DAYS_FOR_HINT && (
        <>
          <Text style={ui.body}>
            So'nggi {DAYS_SHOWN} kunning {lowDays} tasida kayfiyatingiz past bo'libdi. Testdan o'tib
            ko'ring yoki mutaxassis bilan gaplashing.
          </Text>
          <Button label="Testlarga o'tish" variant="outline" onPress={onTakeTest} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  levels: { flexDirection: 'row', gap: 6 },
  level: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  icon: { fontSize: 26 },
  label: { fontSize: 12, textAlign: 'center', color: COLORS.muted },
  chart: { flexDirection: 'row', gap: 10, marginTop: 8 },
  day: { flex: 1, alignItems: 'center', gap: 6 },
  track: {
    width: '100%',
    maxWidth: 44,
    height: 96,
    justifyContent: 'flex-end',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: COLORS.background,
  },
  bar: { width: '100%', borderRadius: 8, backgroundColor: COLORS.primary },
  barLow: { backgroundColor: '#D98A4B' },
});
