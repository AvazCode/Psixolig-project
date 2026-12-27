import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDay, formatWeekday, type Slot } from '../core/schedule';
import { COLORS, ui } from './ui';

export type DayOption = { day: string; freeCount: number; isWorkDay: boolean };

type DayPickerProps = {
  days: DayOption[];
  selected: string;
  onSelect: (day: string) => void;
  canSelectFull?: boolean; // the specialist can also open days without free time
};

function describeDay({ freeCount, isWorkDay }: DayOption): string {
  if (!isWorkDay) return 'dam';
  return freeCount === 0 ? 'band' : `${freeCount} ta`;
}

// Two weeks as a small calendar; each day shows how many free times it has.
export function DayPicker({ days, selected, onSelect, canSelectFull = false }: DayPickerProps) {
  return (
    <View style={styles.days}>
      {days.map((item) => {
        const isSelected = item.day === selected;
        const isDisabled = !item.isWorkDay || (item.freeCount === 0 && !canSelectFull);
        return (
          <Pressable
            key={item.day}
            accessibilityRole="button"
            accessibilityLabel={`${formatDay(item.day)}, bo'sh vaqt: ${describeDay(item)}`}
            aria-selected={isSelected}
            aria-disabled={isDisabled}
            disabled={isDisabled}
            onPress={() => onSelect(item.day)}
            style={[styles.day, isSelected && styles.daySelected, isDisabled && ui.disabled]}
          >
            <Text style={[styles.small, isSelected && styles.textSelected]}>
              {formatWeekday(item.day)}
            </Text>
            <Text style={[styles.date, isSelected && styles.textSelected]}>
              {Number(item.day.slice(-2))}
            </Text>
            <Text
              style={[
                styles.small,
                item.freeCount > 0 && styles.free,
                isSelected && styles.textSelected,
              ]}
            >
              {describeDay(item)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const DAY_PARTS = [
  { label: 'Ertalab', isIncluded: (hour: number) => hour < 12 },
  { label: 'Kunduzi', isIncluded: (hour: number) => hour >= 12 && hour < 17 },
  { label: 'Kechqurun', isIncluded: (hour: number) => hour >= 17 },
];

const SLOT_DESCRIPTIONS = { free: "bo'sh", busy: 'band', mine: 'qabul bor' };

type SlotPickerProps = {
  slots: Slot[];
  selected?: string;
  onSelect: (time: string) => void;
  canSelectBusy?: boolean; // the specialist can open closed times again
};

export function SlotPicker({ slots, selected, onSelect, canSelectBusy = false }: SlotPickerProps) {
  const parts = DAY_PARTS.map(({ label, isIncluded }) => ({
    label,
    slots: slots.filter((slot) => isIncluded(Number(slot.time.slice(0, 2)))),
  })).filter((part) => part.slots.length > 0);

  return (
    <>
      {parts.map((part) => (
        <View key={part.label} style={ui.field}>
          <Text style={ui.muted}>{part.label}</Text>
          <View style={ui.row}>
            {part.slots.map(({ time, state }) => {
              const isSelected = time === selected;
              const isDisabled = state === 'mine' || (state === 'busy' && !canSelectBusy);
              return (
                <Pressable
                  key={time}
                  accessibilityRole="button"
                  accessibilityLabel={`${time}, ${SLOT_DESCRIPTIONS[state]}`}
                  aria-selected={isSelected}
                  aria-disabled={isDisabled}
                  disabled={isDisabled}
                  onPress={() => onSelect(time)}
                  style={[
                    styles.slot,
                    state === 'busy' && styles.slotBusy,
                    state === 'mine' && styles.slotMine,
                    isSelected && styles.daySelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.slotText,
                      state === 'busy' && styles.slotTextBusy,
                      isSelected && styles.textSelected,
                    ]}
                  >
                    {time}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </>
  );
}

export function SlotLegend({ mineLabel }: { mineLabel: string }) {
  return (
    <View style={styles.legend}>
      <LegendItem style={styles.slot} label="bo'sh" />
      <LegendItem style={[styles.slot, styles.slotBusy]} label="band" />
      <LegendItem style={[styles.slot, styles.slotMine]} label={mineLabel} />
    </View>
  );
}

function LegendItem({ style, label }: { style: object; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[style, styles.legendMark]} />
      <Text style={ui.muted}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  days: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 },
  day: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  daySelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  date: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  small: { fontSize: 12, color: COLORS.muted },
  free: { fontWeight: '600', color: COLORS.primary },
  textSelected: { color: COLORS.white },
  slot: {
    minWidth: 72,
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.card,
  },
  slotBusy: { borderColor: COLORS.border, backgroundColor: COLORS.background },
  slotMine: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  slotText: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
  slotTextBusy: { fontWeight: '400', color: COLORS.muted, textDecorationLine: 'line-through' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendMark: {
    minWidth: 16,
    width: 16,
    height: 16,
    borderRadius: 5,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
});
