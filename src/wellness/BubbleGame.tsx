import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, COLORS, ui } from '../components/ui';

const BUBBLE_COUNT = 30;
const BUBBLE_COLORS = ['#8CC7A8', '#9CC9DE', '#F0C48A', '#D9A9C4', '#B3B4E0'];

// Popping bubble wrap: no score to beat and no way to lose, only something calm to do.
export function BubbleGame() {
  const [popped, setPopped] = useState<ReadonlySet<number>>(new Set());
  const [sheets, setSheets] = useState(0);
  const isSheetDone = popped.size === BUBBLE_COUNT;

  const pop = (index: number) => setPopped((current) => new Set(current).add(index));

  const takeNewSheet = () => {
    if (isSheetDone) setSheets(sheets + 1);
    setPopped(new Set());
  };

  return (
    <View style={ui.card}>
      <Text style={ui.heading}>Pufakchalar</Text>
      <Text style={ui.muted}>Shoshilmasdan pufakchalarni yoring. Yutqazib bo'lmaydi.</Text>
      <View style={styles.sheet}>
        {Array.from({ length: BUBBLE_COUNT }, (_, index) => {
          const isPopped = popped.has(index);
          const backgroundColor = BUBBLE_COLORS[(index + sheets) % BUBBLE_COLORS.length];
          return (
            <Pressable
              key={index}
              accessibilityRole="button"
              accessibilityLabel={`${index + 1}-pufakcha`}
              aria-disabled={isPopped}
              disabled={isPopped}
              onPress={() => pop(index)}
              style={({ pressed }) => [
                styles.bubble,
                { backgroundColor },
                pressed && styles.pressed,
                isPopped && styles.popped,
              ]}
            >
              {!isPopped && <View style={styles.shine} />}
            </Pressable>
          );
        })}
      </View>
      <Text style={ui.muted}>
        {isSheetDone ? 'Hammasi yorildi!' : `${popped.size} / ${BUBBLE_COUNT} yorildi`}
        {sheets > 0 ? `, tugagan varaqlar: ${sheets}` : ''}
      </Text>
      <Button label="Yangi varaq" variant="outline" onPress={takeNewSheet} />
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  bubble: { width: 44, height: 44, borderRadius: 22 },
  pressed: { transform: [{ scale: 0.88 }] },
  popped: {
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    transform: [{ scale: 0.82 }],
  },
  shine: {
    position: 'absolute',
    top: 8,
    left: 10,
    width: 12,
    height: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
  },
});
