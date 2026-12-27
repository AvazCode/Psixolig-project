import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Bookable } from './booking';
import {
  ALL_SPECIALISTS,
  DISCLAIMER,
  FEATURED_DOCTOR,
  HOW_IT_WORKS,
  SPECIALIST_FILTERS,
  SPECIALISTS,
  TESTS,
  type Test,
} from './content';
import { Button, Chips, COLORS, Grid, Page, Tag, ui, useIsWide } from './ui';

type BookProps = { onBook: (doctor: Bookable) => void };

function FeaturedDoctorAd({ onBook }: BookProps) {
  const isWide = useIsWide();
  return (
    <View style={[ui.card, ui.cardHighlight, isWide && styles.adWide]}>
      <View style={[styles.adText, isWide && ui.flex]}>
        <View style={ui.row}>
          <Tag label="Reklama" />
        </View>
        <Text style={ui.heading}>{FEATURED_DOCTOR.name}</Text>
        <Text style={ui.body}>{FEATURED_DOCTOR.role}</Text>
        <Text style={ui.muted}>{FEATURED_DOCTOR.details}</Text>
      </View>
      <Button label="Qabulga yozilish" onPress={() => onBook(FEATURED_DOCTOR)} />
    </View>
  );
}

type HomeProps = BookProps & { onStart: (test: Test) => void };

export function HomeScreen({ onStart, onBook }: HomeProps) {
  const isWide = useIsWide();
  return (
    <Page wide>
      <View style={[styles.hero, isWide && styles.heroWide]}>
        <View style={[styles.heroText, isWide && ui.flex]}>
          <Text style={[styles.heroTitle, isWide && styles.heroTitleWide]}>
            Ruhiy holatingizga e'tibor bering
          </Text>
          <Text style={styles.heroBody}>
            Qisqa testdan o'ting, psixiatr maslahati kerak yoki yo'qligi bo'yicha tavsiya oling va
            xohlasangiz javoblaringizni mutaxassisga yuboring.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => onStart(TESTS[0])}
            style={({ pressed }) => [styles.heroButton, pressed && ui.pressed]}
          >
            <Text style={ui.buttonText}>Kayfiyat testini boshlash</Text>
          </Pressable>
        </View>
        <View style={[styles.steps, isWide && styles.stepsWide]}>
          {HOW_IT_WORKS.map((item, index) => (
            <View key={item} style={ui.listItem}>
              <Text style={styles.stepNumber}>{index + 1}</Text>
              <Text style={[styles.heroBody, ui.flex]}>{item}</Text>
            </View>
          ))}
        </View>
      </View>

      <Text style={[ui.title, styles.section]}>Testni tanlang</Text>
      <Grid>
        {TESTS.map((test) => (
          <Pressable
            key={test.id}
            accessibilityRole="button"
            onPress={() => onStart(test)}
            style={({ pressed }) => [ui.card, ui.grow, pressed && ui.pressed]}
          >
            <Text style={ui.heading}>{test.title}</Text>
            <Text style={[ui.body, ui.grow]}>{test.description}</Text>
            <Text style={styles.link}>Boshlash →</Text>
          </Pressable>
        ))}
      </Grid>

      <Text style={[ui.title, styles.section]}>Mutaxassis qabuli</Text>
      <FeaturedDoctorAd onBook={onBook} />
      <Text style={ui.muted}>{DISCLAIMER}</Text>
    </Page>
  );
}

export function SpecialistsScreen({ onBook }: BookProps) {
  const [filter, setFilter] = useState(ALL_SPECIALISTS);
  const visible = SPECIALISTS.filter((item) => filter === ALL_SPECIALISTS || item.role === filter);

  return (
    <Page wide>
      <Text style={ui.title}>Mutaxassislar</Text>
      <Text style={ui.muted}>Demo: ismlar, reytinglar va sharhlar soni o'ylab topilgan.</Text>
      <Chips
        items={SPECIALIST_FILTERS.map((item) => ({ id: item, label: item }))}
        selected={filter}
        onSelect={setFilter}
      />
      <FeaturedDoctorAd onBook={onBook} />
      <Grid>
        {visible.map((item) => (
          <View key={item.id} style={[ui.card, ui.grow]}>
            <View style={styles.specialist}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.name.slice(-1)}</Text>
              </View>
              <View style={ui.flex}>
                <Text style={ui.heading}>{item.name}</Text>
                <Text style={ui.muted}>
                  {item.role}, {item.city}
                </Text>
              </View>
            </View>
            <View style={ui.row}>
              <Text style={styles.rating}>★ {item.rating.toFixed(1)}</Text>
              <Text style={ui.muted}>{item.reviews} ta sharh</Text>
              {item.isAd && <Tag label="Reklama" />}
            </View>
            <Button label="Qabulga yozilish" variant="outline" onPress={() => onBook(item)} />
          </View>
        ))}
      </Grid>
    </Page>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 28, padding: 24, borderRadius: 24, backgroundColor: COLORS.primaryDark },
  heroWide: { flexDirection: 'row', alignItems: 'center', gap: 56, padding: 48 },
  heroText: { gap: 18, alignItems: 'flex-start' },
  heroTitle: { fontSize: 32, lineHeight: 39, fontWeight: '700', color: COLORS.white },
  heroTitleWide: { fontSize: 44, lineHeight: 52 },
  heroBody: { fontSize: 16, lineHeight: 25, color: COLORS.onDark },
  heroButton: {
    paddingVertical: 15,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: COLORS.white,
  },
  steps: { gap: 14 },
  stepsWide: { width: 340 },
  stepNumber: { width: 22, fontSize: 16, lineHeight: 25, fontWeight: '700', color: COLORS.white },
  section: { marginTop: 20 },
  link: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
  adWide: { flexDirection: 'row', alignItems: 'center', gap: 32, padding: 28 },
  adText: { gap: 6 },
  specialist: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primaryLight,
  },
  avatarText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  rating: { fontSize: 16, fontWeight: '700', color: COLORS.text },
});
