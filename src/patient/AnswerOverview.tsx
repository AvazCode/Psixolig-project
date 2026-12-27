import { StyleSheet, Text, View } from 'react-native';
import { ANSWER_OPTIONS, NOTABLE_ANSWER_SCORE, type Test } from '../core/content';
import { COLORS, ui } from '../components/ui';

const SEGMENTS = ANSWER_OPTIONS.length - 1;

// Shows the person their own answers at a glance. It adds no score and no diagnosis.
export function AnswerOverview({ test, answers }: { test: Test; answers: number[] }) {
  return (
    <View style={ui.card}>
      <Text style={ui.heading}>Javoblaringiz bir qarashda</Text>
      {test.questions.map((question, index) => {
        const { score, label } = ANSWER_OPTIONS[answers[index]];
        const isNotable = score >= NOTABLE_ANSWER_SCORE;
        return (
          <View key={question.text} style={ui.field}>
            <View style={styles.header}>
              <Text style={[ui.body, ui.flex]}>{question.topic}</Text>
              <Text style={ui.muted}>{label}</Text>
            </View>
            <View style={styles.segments}>
              {Array.from({ length: SEGMENTS }, (_, segment) => (
                <View
                  key={segment}
                  style={[
                    styles.segment,
                    segment < score && (isNotable ? styles.notable : styles.filled),
                  ]}
                />
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  segments: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  filled: { backgroundColor: '#8CC7A8' },
  notable: { backgroundColor: '#D98A4B' },
});
