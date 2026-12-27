import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AdCard } from './AdCard';
import { getAdsFor, type Ad } from './ads';
import { FAQ } from './articles';
import type { Bookable } from './booking';
import {
  ALL_SPECIALISTS,
  APP_TITLE,
  CRISIS_MESSAGE,
  DISCLAIMER,
  HOW_IT_WORKS,
  SPECIALIST_FILTERS,
  SPECIALISTS,
  type Profile,
  type Test,
} from './content';
import type { WellnessSection } from './WellnessScreen';
import { Button, Chips, COLORS, Grid, Page, Tag, ui, useIsWide } from './ui';

type BookProps = { onBook: (doctor: Bookable) => void };

type AdProps = BookProps & {
  profile: Profile;
  ads: Ad[];
  onAdView: (adId: number) => void;
  onAdClick: (adId: number) => void;
};

// The owner's own card first, then the paid adverts for this page.
function Adverts({ profile, ads, onBook, onAdView, onAdClick }: AdProps) {
  return (
    <>
      <AdCard
        advertiser={profile.name}
        specialty={profile.role}
        text={profile.details}
        onBook={() => onBook(profile)}
      />
      {ads.map((ad) => (
        <AdCard
          key={ad.id}
          advertiser={ad.advertiser}
          specialty={`${ad.specialty}, ${ad.city}`}
          text={ad.text}
          phone={ad.phone}
          onView={() => onAdView(ad.id)}
          onBook={() => {
            onAdClick(ad.id);
            onBook({ id: `ad-${ad.id}`, name: ad.advertiser, role: ad.specialty });
          }}
        />
      ))}
    </>
  );
}

type HomeProps = AdProps & {
  tests: Test[];
  onStart: (test: Test) => void;
  onOpenWellness: (section: WellnessSection) => void;
};

const WELLNESS_LINKS: { section: WellnessSection; title: string; text: string }[] = [
  {
    section: 'diary',
    title: 'Kundalik va vazifalar',
    text: "Kayfiyatni belgilang, kichik vazifalarni bajaring va ketma-ket kunlarni to'plang",
  },
  {
    section: 'exercises',
    title: "Mashqlar va o'yin",
    text: 'Nafas mashqi, 5-4-3-2-1 va pufakchalar',
  },
  {
    section: 'articles',
    title: 'Foydali maqolalar',
    text: 'Uyqu, stress, bolalar va shifokor qabuli haqida',
  },
];

export function HomeScreen({ tests, onStart, onOpenWellness, ...adProps }: HomeProps) {
  const isWide = useIsWide();
  const visibleTests = tests.filter((test) => !test.isHidden);
  const firstTest = visibleTests.at(0);
  return (
    <Page wide>
      <View style={[styles.hero, isWide && styles.heroWide]}>
        <View style={[styles.glow, styles.glowTop]} />
        <View style={[styles.glow, styles.glowBottom]} />
        <View style={[styles.heroText, isWide && ui.flex]}>
          <Text style={[styles.heroTitle, isWide && styles.heroTitleWide]}>
            Ruhiy holatingizga e'tibor bering
          </Text>
          <Text style={styles.heroBody}>
            Qisqa testdan o'ting, psixiatr maslahati kerak yoki yo'qligi bo'yicha tavsiya oling va
            xohlasangiz javoblaringizni mutaxassisga yuboring.
          </Text>
          {firstTest && (
            <Pressable
              accessibilityRole="button"
              onPress={() => onStart(firstTest)}
              style={({ pressed }) => [styles.heroButton, pressed && ui.pressed]}
            >
              <Text style={ui.buttonText}>{firstTest.title}: testni boshlash</Text>
            </Pressable>
          )}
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
      {visibleTests.length === 0 && <Text style={ui.body}>Hozircha ochiq test yo'q.</Text>}
      <Grid>
        {visibleTests.map((test) => (
          <Pressable
            key={test.id}
            accessibilityRole="button"
            onPress={() => onStart(test)}
            style={({ pressed }) => [ui.card, ui.grow, pressed && ui.pressed]}
          >
            <Text style={ui.heading}>{test.title}</Text>
            <Text style={[ui.body, ui.grow]}>{test.description}</Text>
            <Text style={ui.link}>Boshlash →</Text>
          </Pressable>
        ))}
      </Grid>

      <Text style={[ui.title, styles.section]}>O'zingizga g'amxo'rlik</Text>
      <View style={[styles.wellness, isWide && ui.flexRow]}>
        {WELLNESS_LINKS.map((item) => (
          <Pressable
            key={item.title}
            accessibilityRole="button"
            onPress={() => onOpenWellness(item.section)}
            style={({ pressed }) => [
              ui.card,
              ui.cardHighlight,
              isWide && ui.flex,
              pressed && ui.pressed,
            ]}
          >
            <Text style={ui.heading}>{item.title}</Text>
            <Text style={[ui.body, isWide && ui.grow]}>{item.text}</Text>
            <Text style={ui.link}>Ochish →</Text>
          </Pressable>
        ))}
      </View>

      <Text style={[ui.title, styles.section]}>Mutaxassis qabuli</Text>
      <Adverts {...adProps} ads={getAdsFor(adProps.ads, 'home')} />

      <Text style={[ui.title, styles.section]}>Ko'p so'raladigan savollar</Text>
      <View style={[ui.card, styles.faq]}>
        {FAQ.map((item, index) => (
          <FaqItem key={item.question} {...item} isFirst={index === 0} />
        ))}
      </View>

      <View style={[styles.footer, isWide && ui.flexRow]}>
        <View style={[styles.footerPart, isWide && ui.flex]}>
          <Text style={styles.footerTitle}>{APP_TITLE}</Text>
          <Text style={styles.heroBody}>{DISCLAIMER}</Text>
        </View>
        <View style={[styles.footerPart, isWide && ui.flex]}>
          <Text style={styles.footerTitle}>Shoshilinch holatda</Text>
          <Text style={styles.heroBody}>{CRISIS_MESSAGE}</Text>
        </View>
      </View>
    </Page>
  );
}

type FaqItemProps = { question: string; answer: string; isFirst: boolean };

function FaqItem({ question, answer, isFirst }: FaqItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <View style={!isFirst && styles.faqDivider}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={() => setIsOpen(!isOpen)}
        style={styles.faqQuestion}
      >
        <Text style={[styles.faqText, ui.flex]}>{question}</Text>
        <Text style={styles.faqText}>{isOpen ? '−' : '+'}</Text>
      </Pressable>
      {isOpen && <Text style={[ui.body, styles.faqAnswer]}>{answer}</Text>}
    </View>
  );
}

export function SpecialistsScreen(props: AdProps) {
  const { onBook } = props;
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
      <Adverts {...props} ads={getAdsFor(props.ads, 'specialists')} />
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
  hero: {
    gap: 28,
    padding: 24,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: COLORS.primaryDark,
  },
  glow: { position: 'absolute', borderRadius: 999, backgroundColor: '#1F5A41' },
  glowTop: { width: 320, height: 320, top: -170, right: -90 },
  glowBottom: { width: 220, height: 220, bottom: -140, left: '32%' },
  wellness: { gap: 16 },
  faq: { gap: 0, paddingVertical: 6 },
  faqDivider: { borderTopWidth: 1, borderColor: COLORS.border },
  faqQuestion: { flexDirection: 'row', gap: 12, paddingVertical: 16 },
  faqText: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  faqAnswer: { paddingBottom: 16 },
  footer: {
    gap: 24,
    marginTop: 20,
    padding: 24,
    borderRadius: 24,
    backgroundColor: COLORS.primaryDark,
  },
  footerPart: { gap: 8 },
  footerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.white },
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
