import { StyleSheet, Text, View } from 'react-native';
import { COLORS, ui } from '../components/ui';
import { formatDay, toDayKey, WEEK } from '../core/schedule';
import { getCalendarDays, MOOD_LEVELS, type Moods } from '../core/wellness';

const WEEKS_SHOWN = 5;

export function MoodCalendar({ moods, now }: { moods: Moods; now: Date }) {
  const today = toDayKey(now);
  return (
    <View style={ui.card}>
      <Text style={ui.heading}>So'nggi 5 hafta</Text>
      <View style={styles.grid}>
        {WEEK.map(({ day, label }) => (
          <View key={day} style={styles.cell}>
            <Text style={styles.text}>{label}</Text>
          </View>
        ))}
        {getCalendarDays(WEEKS_SHOWN, now).map((day) => {
          const level = MOOD_LEVELS.find((item) => item.value === moods[day]);
          return (
            <View key={day} style={styles.cell}>
              <View
                accessible
                accessibilityLabel={`${formatDay(day)}: ${level?.label ?? 'belgilanmagan'}`}
                style={[
                  styles.day,
                  level && { backgroundColor: level.color },
                  day === today && styles.today,
                  day > today && styles.future,
                ]}
              >
                <Text style={styles.text}>{level ? level.icon : Number(day.slice(-2))}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 },
  cell: { width: `${100 / 7}%`, alignItems: 'center' },
  day: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: COLORS.background,
  },
  today: { borderWidth: 2, borderColor: COLORS.primary },
  future: { opacity: 0.4 },
  text: { fontSize: 13, color: COLORS.muted },
});
