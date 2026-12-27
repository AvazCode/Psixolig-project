import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { Button, COLORS, ui } from './ui';

const PHASES = [
  { label: 'Nafas oling', seconds: 4, scale: 1 },
  { label: 'Ushlab turing', seconds: 4, scale: 1 },
  { label: 'Nafas chiqaring', seconds: 6, scale: 0.55 },
];
const ROUNDS = 4;
const REST_SCALE = 0.55;
const CYCLE_SECONDS = PHASES.reduce((sum, phase) => sum + phase.seconds, 0);

// Finds the phase and the seconds left in it for a moment of the exercise.
function getMoment(elapsed: number) {
  let left = elapsed % CYCLE_SECONDS;
  for (const phase of PHASES) {
    if (left < phase.seconds) return { phase, secondsLeft: phase.seconds - left };
    left -= phase.seconds;
  }
  return { phase: PHASES[0], secondsLeft: PHASES[0].seconds };
}

export function BreathingExercise() {
  const [elapsed, setElapsed] = useState<number | null>(null); // null when not running
  const [isFinished, setIsFinished] = useState(false);
  const scale = useRef(new Animated.Value(REST_SCALE)).current;

  const isRunning = elapsed !== null;
  const moment = isRunning ? getMoment(elapsed) : null;
  const phase = moment?.phase;

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => setElapsed((value) => (value ?? 0) + 1), 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  useEffect(() => {
    if (elapsed !== null && elapsed >= CYCLE_SECONDS * ROUNDS) {
      setElapsed(null);
      setIsFinished(true);
    }
  }, [elapsed]);

  useEffect(() => {
    const animation = Animated.timing(scale, {
      toValue: phase?.scale ?? REST_SCALE,
      duration: (phase?.seconds ?? 0.4) * 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [phase, scale]);

  const start = () => {
    setIsFinished(false);
    setElapsed(0);
  };

  return (
    <View style={ui.card}>
      <Text style={ui.heading}>Nafas mashqi</Text>
      <Text style={ui.muted}>
        Taxminan 1 daqiqa. Doira kattalashganda nafas oling, kichrayganda chiqaring.
      </Text>
      <View style={styles.stage}>
        <Animated.View style={[styles.circle, { transform: [{ scale }] }]} />
        <View style={styles.caption}>
          <Text style={styles.phase}>
            {phase?.label ?? (isFinished ? 'Barakalla!' : 'Tayyormisiz?')}
          </Text>
          {moment && <Text style={styles.seconds}>{moment.secondsLeft}</Text>}
        </View>
      </View>
      {elapsed !== null && (
        <Text style={[ui.muted, styles.center]}>
          {Math.min(Math.floor(elapsed / CYCLE_SECONDS) + 1, ROUNDS)} / {ROUNDS} marta
        </Text>
      )}
      <Button
        label={isRunning ? "To'xtatish" : isFinished ? 'Yana bir marta' : 'Mashqni boshlash'}
        variant={isRunning ? 'outline' : 'primary'}
        onPress={isRunning ? () => setElapsed(null) : start}
      />
      <Text style={ui.muted}>Boshingiz aylansa, mashqni to'xtatib, odatdagidek nafas oling.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { height: 220, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 210, height: 210, borderRadius: 105, backgroundColor: '#BFDCCB' },
  caption: { position: 'absolute', alignItems: 'center' },
  phase: { fontSize: 17, fontWeight: '700', color: COLORS.primaryDark },
  seconds: { fontSize: 30, fontWeight: '700', color: COLORS.primaryDark },
  center: { textAlign: 'center' },
});
