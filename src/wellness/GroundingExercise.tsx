import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, COLORS, ui } from '../components/ui';

const STEPS = [
  { count: 5, text: "ta narsani ko'ring", hint: 'Atrofingizga qarang: deraza, gul, stol...' },
  { count: 4, text: 'ta narsani ushlab his qiling', hint: 'Kiyim matosi, stol usti, kosa...' },
  { count: 3, text: 'ta tovushni eshiting', hint: 'Shamol, soat, uzoqdagi mashina...' },
  { count: 2, text: 'ta hidni sezing', hint: "Choy, sovun, ko'chadagi havo..." },
  { count: 1, text: "ta ta'mni sezing", hint: 'Bir qultum suv yoki choy iching.' },
];

export function GroundingExercise() {
  const [step, setStep] = useState(0);
  const [found, setFound] = useState(0);
  const current = STEPS.at(step);

  const markOne = () => {
    if (!current) return;
    if (found + 1 < current.count) {
      setFound(found + 1);
    } else {
      setStep(step + 1);
      setFound(0);
    }
  };

  const restart = () => {
    setStep(0);
    setFound(0);
  };

  return (
    <View style={ui.card}>
      <Text style={ui.heading}>5-4-3-2-1 mashqi</Text>
      <Text style={ui.muted}>
        Xavotir kelganda diqqatni hozirgi paytga qaytaradi. Har topganingizda doirani bosing.
      </Text>
      {current ? (
        <>
          <Text style={styles.task}>
            {current.count} {current.text}
          </Text>
          <Text style={ui.muted}>{current.hint}</Text>
          <View style={styles.dots}>
            {Array.from({ length: current.count }, (_, index) => {
              const isFound = index < found;
              return (
                <Pressable
                  key={index}
                  accessibilityRole="button"
                  accessibilityLabel={`${index + 1}-topildi`}
                  aria-disabled={isFound}
                  disabled={isFound}
                  onPress={markOne}
                  style={[styles.dot, isFound && styles.dotFound]}
                >
                  <Text style={[styles.dotText, isFound && styles.dotTextFound]}>
                    {isFound ? '✓' : index + 1}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={ui.muted}>
            {step + 1} / {STEPS.length} bosqich
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.task}>Mashq tugadi</Text>
          <Text style={ui.body}>
            O'zingizni qanday his qilyapsiz? Kerak bo'lsa, mashqni takrorlang yoki yaqin insoningiz
            bilan gaplashing.
          </Text>
          <Button label="Mashqni takrorlash" variant="outline" onPress={restart} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  task: { fontSize: 22, lineHeight: 30, fontWeight: '700', color: COLORS.primary },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, minHeight: 52 },
  dot: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  dotFound: { backgroundColor: COLORS.primary },
  dotText: { fontSize: 17, fontWeight: '700', color: COLORS.primary },
  dotTextFound: { color: COLORS.white },
});
