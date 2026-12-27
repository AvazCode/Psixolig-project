import { StyleSheet, Text, View } from 'react-native';
import { getMonthlyIncome, type Ad } from '../core/ads';
import type { Booking } from '../core/booking';
import { RECOMMENDATION_LEVELS } from '../core/content';
import { formatMoney } from '../core/money';
import { getRecommendation, type PatientCase } from '../core/logic';
import { COLORS, Page, ui, useIsWide } from '../components/ui';

type Props = { cases: PatientCase[]; bookings: Booking[]; ads: Ad[] };

const LEVEL_LABELS = ['Kuzatib borish', 'Maslahat tavsiya etilgan', 'Psixiatrga murojaat'];

export function StatsSection({ cases, bookings, ads }: Props) {
  const isWide = useIsWide();
  const waiting = cases.filter((item) => !item.review);
  const numbers = [
    { label: 'Jami arizalar', value: String(cases.length) },
    { label: 'Javob kutilmoqda', value: String(waiting.length) },
    {
      label: 'Shoshilinch',
      value: String(waiting.filter((item) => item.hasCrisis).length),
      isUrgent: true,
    },
    { label: 'Qabullar', value: String(bookings.length) },
    { label: "Reklama ko'rilgan", value: String(ads.reduce((sum, ad) => sum + ad.views, 0)) },
    { label: 'Oylik reklama tushumi', value: formatMoney(getMonthlyIncome(ads)) },
  ];

  const titles = [...new Set(cases.map((item) => item.test.title))];
  const byTest = titles
    .map((title) => ({ label: title, value: cases.filter((c) => c.test.title === title).length }))
    .sort((a, b) => b.value - a.value);
  const byLevel = RECOMMENDATION_LEVELS.map((level, index) => ({
    label: LEVEL_LABELS[index],
    value: cases.filter((c) => getRecommendation(c.answers, c.hasCrisis) === level).length,
  }));

  return (
    <Page wide>
      <Text style={ui.title}>Statistika</Text>
      <View style={styles.numbers}>
        {numbers.map((item) => (
          <View key={item.label} style={[ui.card, isWide ? styles.third : styles.half]}>
            <Text style={[styles.value, item.isUrgent && item.value !== '0' && styles.urgent]}>
              {item.value}
            </Text>
            <Text style={ui.muted}>{item.label}</Text>
          </View>
        ))}
      </View>
      <Bars title="Testlar bo'yicha arizalar" items={byTest} total={cases.length} />
      <Bars title="Tavsiyalar bo'yicha" items={byLevel} total={cases.length} />
      <Text style={ui.muted}>
        Demo: raqamlar shu qurilmadagi arizalardan hisoblanadi. «Demo bemor» yozuvlari o'ylab
        topilgan.
      </Text>
    </Page>
  );
}

type BarsProps = { title: string; items: { label: string; value: number }[]; total: number };

function Bars({ title, items, total }: BarsProps) {
  return (
    <View style={ui.card}>
      <Text style={ui.heading}>{title}</Text>
      {items.length === 0 && <Text style={ui.muted}>Hali ma'lumot yo'q.</Text>}
      {items.map((item) => (
        <View key={item.label} style={ui.field}>
          <View style={styles.barHeader}>
            <Text style={[ui.body, ui.shrink]}>{item.label}</Text>
            <Text style={styles.barValue}>{item.value} ta</Text>
          </View>
          <View style={ui.progressTrack}>
            <View
              style={[ui.progressFill, { width: `${total ? (item.value / total) * 100 : 0}%` }]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  numbers: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  third: { width: '32%', gap: 4 },
  half: { width: '48.3%', gap: 4, padding: 16 },
  value: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  urgent: { color: COLORS.danger },
  barHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  barValue: { fontSize: 15, fontWeight: '600', color: COLORS.text },
});
