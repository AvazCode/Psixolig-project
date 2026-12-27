import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, COLORS, Tag, ui } from '../components/ui';
import { FORMAT_LABELS, type BookingRequest } from '../core/booking';
import { formatPrice } from '../core/money';
import { formatNearDay, type FreeTime } from '../core/schedule';
import type { Specialist } from '../core/specialists';

const QUICK_TIMES = 3;

type Props = {
  item: Specialist;
  freeTimes: FreeTime[];
  isFavourite: boolean;
  now: Date;
  onToggleFavourite: () => void;
  onBook: (request: BookingRequest) => void;
};

export function SpecialistCard(props: Props) {
  const { item, freeTimes, isFavourite, now, onToggleFavourite, onBook } = props;
  return (
    <View style={[ui.card, ui.grow]}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.slice(-1)}</Text>
        </View>
        <View style={ui.flex}>
          <Text style={ui.heading}>{item.name}</Text>
          <Text style={ui.muted}>
            {item.role}, {item.city}
          </Text>
        </View>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={`Saqlash: ${item.name}`}
          aria-checked={isFavourite}
          hitSlop={8}
          onPress={onToggleFavourite}
        >
          <Text style={[styles.heart, isFavourite && styles.heartActive]}>
            {isFavourite ? '♥' : '♡'}
          </Text>
        </Pressable>
      </View>
      <Text style={ui.body}>{item.about}</Text>
      <View style={ui.row}>
        <Text style={styles.rating}>★ {item.rating.toFixed(1)}</Text>
        <Text style={ui.muted}>
          {item.reviews} ta sharh, {item.years} yil tajriba
        </Text>
      </View>
      <View style={ui.row}>
        <Tag label={formatPrice(item.price)} />
        {item.schedule.formats.map((format) => (
          <Tag key={format} label={FORMAT_LABELS[format]} />
        ))}
        {item.isAd && <Tag label="Reklama" />}
      </View>
      <View style={[ui.field, ui.grow]}>
        <Text style={ui.muted}>
          {freeTimes.length > 0 ? "Eng yaqin bo'sh vaqtlar" : "Yaqin ikki haftada bo'sh vaqt yo'q"}
        </Text>
        <View style={ui.row}>
          {freeTimes.slice(0, QUICK_TIMES).map(({ day, time }) => (
            <Pressable
              key={`${day} ${time}`}
              accessibilityRole="button"
              onPress={() => onBook({ doctorId: item.id, day, time })}
              style={({ pressed }) => [ui.chip, ui.optionSelected, pressed && ui.pressed]}
            >
              <Text style={ui.optionTextSelected}>
                {formatNearDay(day, now)} {time}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Button
        label="Qabulga yozilish"
        variant="outline"
        onPress={() => onBook({ doctorId: item.id })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primaryLight,
  },
  avatarText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  heart: { fontSize: 28, lineHeight: 32, color: COLORS.muted },
  heartActive: { color: COLORS.danger },
  rating: { fontSize: 16, fontWeight: '700', color: COLORS.text },
});
