import { StyleSheet, Text, View } from 'react-native';
import { COLORS, ui } from '../components/ui';
import type { Achievement } from '../core/wellness';

export function Achievements({ items }: { items: Achievement[] }) {
  const earned = items.filter((item) => item.value >= item.goal).length;
  return (
    <View style={ui.card}>
      <Text style={ui.heading}>
        Yutuqlar: {earned} / {items.length}
      </Text>
      <View style={styles.items}>
        {items.map((item) => {
          const isEarned = item.value >= item.goal;
          return (
            <View key={item.id} style={[styles.item, isEarned && styles.earned]}>
              <Text style={[styles.icon, !isEarned && ui.disabled]}>{item.icon}</Text>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={[styles.progress, isEarned && ui.optionTextSelected]}>
                {isEarned ? 'Olindi' : `${item.value} / ${item.goal}`}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  items: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  item: {
    width: '31.5%',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  earned: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  icon: { fontSize: 26 },
  title: { fontSize: 13, textAlign: 'center', color: COLORS.text },
  progress: { fontSize: 12, color: COLORS.muted },
});
