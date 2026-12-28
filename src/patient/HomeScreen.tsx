import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, Grid, Page, ui, useIsWide } from '../components/ui';
import { getAdsFor } from '../core/ads';
import { useAiName } from '../core/ai';
import { FAQ } from '../core/articles';
import type { Booking } from '../core/booking';
import { APP_TITLE, CRISIS_MESSAGE, DISCLAIMER, HOW_IT_WORKS, type Test } from '../core/content';
import type { WellnessSection } from '../wellness/WellnessScreen';
import { Adverts, type AdvertsProps } from './Adverts';
import { UpcomingVisit } from './UpcomingVisit';

type HomeProps = AdvertsProps & {
  tests: Test[];
  nextVisit?: Booking;
  now: Date;
  onStart: (test: Test) => void;
  onOpenVisits: () => void;
  onOpenAiSettings: () => void;
  onOpenWellness: (section: WellnessSection) => void;
};

const WELLNESS_LINKS: { section: WellnessSection; title: string; text: string }[] = [
  {
    section: 'diary',
    title: 'Kundalik va vazifalar',
    text: "Kayfiyatni belgilang, kichik vazifalarni bajaring va yutuqlarni to'plang",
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

export function HomeScreen(props: HomeProps) {
  const {
    tests,
    nextVisit,
    now,
    onStart,
    onOpenVisits,
    onOpenAiSettings,
    onOpenWellness,
    ...advertsProps
  } = props;
  const isWide = useIsWide();
  const aiName = useAiName();
  const visibleTests = tests.filter((test) => !test.isHidden);
  const firstTest = visibleTests.at(0);
  return (
    <Page wide>
      {nextVisit && <UpcomingVisit booking={nextVisit} now={now} onOpen={onOpenVisits} />}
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

      <Pressable
        accessibilityRole="button"
        onPress={onOpenAiSettings}
        style={({ pressed }) => [ui.card, ui.cardHighlight, pressed && ui.pressed]}
      >
        <Text style={ui.heading}>{aiName ? `AI yordamchi ulangan: ${aiName}` : "AI qo'shish"}</Text>
        <Text style={ui.body}>
          {aiName
            ? 'AI test savollarini siz uchun yangidan tuzadi va shaxsiy maslahat beradi.'
            : 'Groq, Gemini, ChatGPT, Claude yoki boshqa AI kalitini ulang: u savollarni siz uchun tuzadi va shaxsiy maslahat beradi.'}
        </Text>
        <Text style={ui.link}>{aiName ? 'AI sozlamalari →' : 'Kalitni ulash →'}</Text>
      </Pressable>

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
      <Adverts {...advertsProps} ads={getAdsFor(advertsProps.ads, 'home')} />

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
});
