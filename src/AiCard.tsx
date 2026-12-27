import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { getAiErrorMessage, requestAdvice, type Advice } from './ai';
import type { Test } from './content';
import { explain } from './logic';
import { Button, FormError, ui } from './ui';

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

  // After a "Ha" on the crisis question only the fixed text is shown, never AI output.
  const canUseAi = usesAi && !hasCrisis;

  const load = async () => {
    setError(null);
    try {
      onAdvice(await requestAdvice(test, answers, recommendation));
    } catch (reason) {
      setError(getAiErrorMessage(reason));
    }
  };

  useEffect(() => {
    if (canUseAi && !advice) load();
    // Only a change of `canUseAi` should trigger a new request; retries use the button.
  }, [canUseAi]);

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
            <Button label="Qayta urinish" variant="outline" onPress={load} />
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
