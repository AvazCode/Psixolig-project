import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { getAiErrorMessage, requestAdvice, type Advice } from '../core/ai';
import type { Test } from '../core/content';
import { explain } from '../core/logic';
import { Button, FormError, ui } from '../components/ui';

type Props = {
  test: Test;
  answers: number[];
  hasCrisis: boolean;
  recommendation: string;
  usesAi: boolean;
  advice: Advice | null;
  onAdvice: (advice: Advice) => void;
};

export function AiCard(props: Props) {
  const { test, answers, hasCrisis, recommendation, usesAi, advice, onAdvice } = props;
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(1);

  // After a "Ha" on the crisis question only the fixed text is shown, never AI output.
  const canUseAi = usesAi && !hasCrisis;

  useEffect(() => {
    if (!canUseAi || advice) return;
    let isCurrent = true; // an answer that arrives after leaving the page is ignored
    requestAdvice(test, answers, recommendation).then(
      (result) => isCurrent && onAdvice(result),
      (reason) => isCurrent && setError(getAiErrorMessage(reason)),
    );
    return () => {
      isCurrent = false;
    };
  }, [canUseAi, advice, attempt, test, answers, recommendation, onAdvice]);

  const retry = () => {
    setError(null);
    setAttempt(attempt + 1);
  };

  if (!canUseAi || !advice) {
    return (
      <View style={[ui.card, ui.cardHighlight]}>
        <Text style={ui.heading}>Nega shunday tavsiya?</Text>
        <Text style={ui.body}>{explain(test, answers, hasCrisis)}</Text>
        {canUseAi && error === null && (
          <Text accessibilityLiveRegion="polite" style={ui.muted}>
            AI shaxsiy maslahat yozmoqda...
          </Text>
        )}
        {canUseAi && error !== null && (
          <>
            <FormError message={error} />
            <Button label="Qayta urinish" variant="outline" onPress={retry} />
          </>
        )}
      </View>
    );
  }

  return (
    <View style={[ui.card, ui.cardHighlight]}>
      <Text style={ui.eyebrow}>AI YORDAMCHI</Text>
      <Text style={ui.heading}>Nega shunday tavsiya?</Text>
      <Text style={ui.body}>{advice.explanation}</Text>
      <Text style={ui.heading}>Hozir nima qilish mumkin</Text>
      {advice.tips.map((tip, index) => (
        <View key={tip} style={ui.listItem}>
          <Text style={ui.listNumber}>{index + 1}</Text>
          <Text style={[ui.body, ui.flex]}>{tip}</Text>
        </View>
      ))}
      <Text style={ui.muted}>
        Matnni AI yozdi, unda xato bo'lishi mumkin. Bu tashxis emas va mutaxassis o'rnini bosmaydi.
      </Text>
    </View>
  );
}
