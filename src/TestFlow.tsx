import { useState } from 'react';
import { Text, View } from 'react-native';
import { ANSWER_OPTIONS, DISCLAIMER, type Test } from './content';
import { explain, getRecommendation, getScore } from './logic';
import { Button, CrisisBanner, Field, Option, Page, ui } from './ui';

export type Submission = { name: string; age: string; answers: number[]; hasCrisis: boolean };

type Props = {
  test: Test;
  onExit: () => void;
  onSubmit: (submission: Submission) => void;
};

type Stage = 'questions' | 'result' | 'send';

export function TestFlow({ test, onExit, onSubmit }: Props) {
  const [stage, setStage] = useState<Stage>('questions');
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [crisisAnswer, setCrisisAnswer] = useState<boolean | null>(null);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [hasConsent, setHasConsent] = useState(false);

  const totalSteps = test.questions.length + 1; // + crisis question
  const isCrisisStep = step === test.questions.length;
  const isAnswered = isCrisisStep ? crisisAnswer !== null : answers[step] !== undefined;
  const hasCrisis = crisisAnswer === true;

  const selectAnswer = (option: number) => {
    const next = [...answers];
    next[step] = option;
    setAnswers(next);
  };

  const restart = () => {
    setAnswers([]);
    setCrisisAnswer(null);
    setStep(0);
    setStage('questions');
  };

  const crisisCard = (
    <View style={ui.card}>
      <Text style={ui.heading}>{test.crisisQuestion}</Text>
      <Option label="Ha" selected={crisisAnswer === true} onPress={() => setCrisisAnswer(true)} />
      <Option label="Yo'q" selected={crisisAnswer === false} onPress={() => setCrisisAnswer(false)} />
    </View>
  );

  if (stage === 'questions') {
    return (
      <Page key={`question-${step}`}>
        <Text style={ui.muted}>
          {test.title}: savol {step + 1} / {totalSteps}
        </Text>
        <View style={ui.progressTrack}>
          <View style={[ui.progressFill, { width: `${((step + 1) / totalSteps) * 100}%` }]} />
        </View>
        {hasCrisis && <CrisisBanner />}
        {isCrisisStep ? (
          crisisCard
        ) : (
          <View style={ui.card}>
            <Text style={ui.heading}>{test.questions[step].text}</Text>
            {ANSWER_OPTIONS.map((option, index) => (
              <Option
                key={option.label}
                label={option.label}
                selected={answers[step] === index}
                onPress={() => selectAnswer(index)}
              />
            ))}
          </View>
        )}
        <Button
          label={isCrisisStep ? "Natijani ko'rish" : 'Keyingi'}
          disabled={!isAnswered}
          onPress={() => (isCrisisStep ? setStage('result') : setStep(step + 1))}
        />
        <Button
          label="Orqaga"
          variant="secondary"
          onPress={() => (step === 0 ? onExit() : setStep(step - 1))}
        />
      </Page>
    );
  }

  if (stage === 'result') {
    const recommendation = getRecommendation(getScore(answers), hasCrisis);
    return (
      <Page key="result">
        <Text style={ui.title}>Natija</Text>
        {hasCrisis && <CrisisBanner />}
        <View style={ui.card}>
          <Text style={ui.heading}>{recommendation.title}</Text>
          <Text style={ui.body}>{recommendation.text}</Text>
        </View>
        <View style={[ui.card, ui.cardHighlight]}>
          <Text style={ui.heading}>🤖 AI yordamchi: nega shunday tavsiya?</Text>
          <Text style={ui.body}>{explain(test, answers, hasCrisis)}</Text>
          <Text style={ui.muted}>
            Demo: matn tayyor qoidalar asosida tuziladi, haqiqiy AI hali ulanmagan.
          </Text>
        </View>
        <Button label="Javoblarni psixiatrga yuborish" onPress={() => setStage('send')} />
        {crisisCard}
        <Text style={ui.muted}>{DISCLAIMER}</Text>
        <Button label="Qayta boshlash" variant="secondary" onPress={restart} />
        <Button label="Bosh sahifa" variant="secondary" onPress={onExit} />
      </Page>
    );
  }

  return (
    <Page key="send">
      <Text style={ui.title}>Psixiatrga yuborish</Text>
      {hasCrisis && <CrisisBanner />}
      <View style={ui.card}>
        <Field label="Ism yoki taxallus" value={name} onChange={setName} />
        <Field label="Yosh" value={age} onChange={setAge} numeric />
        <Option
          role="checkbox"
          label="Javoblarimni psixiatr ko'rishiga roziman"
          selected={hasConsent}
          onPress={() => setHasConsent(!hasConsent)}
        />
        <Text style={ui.muted}>
          Demo: ma'lumot haqiqiy shifokorga bormaydi, shu qurilmada qoladi va ilova yopilganda o'chadi.
        </Text>
      </View>
      <Button
        label="Yuborish"
        disabled={!hasConsent || name.trim() === ''}
        onPress={() => onSubmit({ name: name.trim(), age: age.trim(), answers, hasCrisis })}
      />
      <Button label="Orqaga" variant="secondary" onPress={() => setStage('result')} />
    </Page>
  );
}
