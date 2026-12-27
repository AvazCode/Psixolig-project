import { useState } from 'react';
import { Text, View } from 'react-native';
import { AiSettings } from '../components/AiSettings';
import { generateQuestions, getAiErrorMessage, useIsAiConfigured, type Advice } from '../core/ai';
import { AiCard } from './AiCard';
import { AnswerOverview } from './AnswerOverview';
import { ANSWER_OPTIONS, DISCLAIMER, RECOMMENDATION_LEVELS, type Test } from '../core/content';
import { getRecommendation } from '../core/logic';
import type { CaseDraft } from '../core/useAppData';
import { SendForm } from './SendForm';
import { Button, CrisisBanner, FormError, Option, Page, ui } from '../components/ui';

type Props = {
  baseTest: Test;
  onExit: () => void;
  onFindSpecialist: () => void;
  onSubmit: (draft: CaseDraft) => void;
};

type Stage = 'intro' | 'aiSettings' | 'questions' | 'result' | 'send';

export function TestFlow({ baseTest, onExit, onFindSpecialist, onSubmit }: Props) {
  const isAiConfigured = useIsAiConfigured();
  const [stage, setStage] = useState<Stage>('intro');
  const [test, setTest] = useState(baseTest);
  const [usesAi, setUsesAi] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [advice, setAdvice] = useState<Advice | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [crisisAnswer, setCrisisAnswer] = useState<boolean | null>(null);

  const totalSteps = test.questions.length + 1; // + crisis question
  const isCrisisStep = step === test.questions.length;
  const isAnswered = isCrisisStep ? crisisAnswer !== null : answers[step] !== undefined;
  const hasCrisis = crisisAnswer === true;

  const start = (nextTest: Test, withAi: boolean) => {
    setTest(nextTest);
    setUsesAi(withAi);
    setAdvice(null);
    setAnswers([]);
    setCrisisAnswer(null);
    setStep(0);
    setStage('questions');
  };

  const startWithAi = async () => {
    setIsGenerating(true);
    setAiError(null);
    try {
      const questions = await generateQuestions(baseTest);
      start({ ...baseTest, questions, isAiGenerated: true }, true);
    } catch (reason) {
      setAiError(getAiErrorMessage(reason));
    } finally {
      setIsGenerating(false);
    }
  };

  const selectAnswer = (option: number) => {
    const next = [...answers];
    next[step] = option;
    setAnswers(next);
    setAdvice(null);
  };

  const crisisCard = (
    <View style={ui.card}>
      <Text style={ui.heading}>{test.crisisQuestion}</Text>
      <Option label="Ha" selected={crisisAnswer === true} onPress={() => setCrisisAnswer(true)} />
      <Option
        label="Yo'q"
        selected={crisisAnswer === false}
        onPress={() => setCrisisAnswer(false)}
      />
    </View>
  );

  const openAiSettings = () => {
    setAiError(null);
    setStage('aiSettings');
  };

  if (stage === 'aiSettings') return <AiSettings onBack={() => setStage('intro')} />;

  if (stage === 'intro') {
    return (
      <Page key="intro" onBack={onExit}>
        <Text style={ui.eyebrow}>{totalSteps} TA SAVOL</Text>
        <Text style={ui.title}>{baseTest.title}</Text>
        <Text style={ui.body}>{baseTest.description}.</Text>
        {!isAiConfigured && (
          <View style={[ui.card, ui.cardHighlight]}>
            <Text style={ui.heading}>AI bilan</Text>
            <Text style={ui.body}>
              AI savollarni siz uchun yangidan tuzadi va shaxsiy maslahat beradi. Buning uchun avval
              o'z kalitingizni ulang.
            </Text>
            <Button label="AI'ni ulash" onPress={openAiSettings} />
          </View>
        )}
        {isAiConfigured && (
          <View style={[ui.card, ui.cardHighlight]}>
            <Text style={ui.heading}>AI bilan</Text>
            <Text style={ui.body}>
              Savollarni AI siz uchun yangidan tuzadi va oxirida shaxsiy maslahat beradi.
            </Text>
            <Text style={ui.muted}>
              Javoblaringiz ism va yoshsiz Groq AI xizmatiga yuboriladi. Oxirgi xavfsizlik savoliga
              bergan javobingiz yuborilmaydi.
            </Text>
            {aiError !== null && (
              <>
                <FormError message={aiError} />
                <Text style={ui.muted}>Qayta urining yoki tayyor savollar bilan boshlang.</Text>
              </>
            )}
            <Button
              label={isGenerating ? 'AI savol tuzmoqda...' : 'AI bilan boshlash'}
              disabled={isGenerating}
              onPress={startWithAi}
            />
            {aiError !== null && (
              <Button
                label="AI sozlamalari"
                variant="secondary"
                disabled={isGenerating}
                onPress={openAiSettings}
              />
            )}
          </View>
        )}
        <Button
          label="Tayyor savollar bilan boshlash"
          variant="outline"
          disabled={isGenerating}
          onPress={() => start(baseTest, false)}
        />
        <Text style={ui.muted}>{DISCLAIMER}</Text>
      </Page>
    );
  }

  if (stage === 'questions') {
    return (
      <Page
        key={`question-${step}`}
        onBack={() => (step === 0 ? setStage('intro') : setStep(step - 1))}
        onExit={onExit}
      >
        <Text style={ui.muted}>
          {test.title}: savol {step + 1} / {totalSteps}
          {test.isAiGenerated && !isCrisisStep ? ' (AI tuzgan)' : ''}
        </Text>
        <View style={ui.progressTrack}>
          <View style={[ui.progressFill, { width: `${((step + 1) / totalSteps) * 100}%` }]} />
        </View>
        {hasCrisis && <CrisisBanner />}
        {isCrisisStep ? (
          crisisCard
        ) : (
          <View style={ui.card}>
            <Text style={ui.muted}>So'nggi 2 haftani o'ylab javob bering</Text>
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
      </Page>
    );
  }

  if (stage === 'result') {
    // The level always comes from the fixed thresholds, never from the AI.
    const recommendation = getRecommendation(answers, hasCrisis);
    const needsSpecialist = !hasCrisis && recommendation !== RECOMMENDATION_LEVELS[0];
    return (
      <Page key="result" onBack={() => setStage('questions')} onExit={onExit}>
        <Text style={ui.eyebrow}>{test.title.toUpperCase()}</Text>
        <Text style={ui.title}>Natija</Text>
        {hasCrisis && <CrisisBanner />}
        <View style={ui.card}>
          <Text style={ui.heading}>{recommendation.title}</Text>
          <Text style={ui.body}>{recommendation.text}</Text>
          <Button label="Javoblarni psixiatrga yuborish" onPress={() => setStage('send')} />
          {needsSpecialist && (
            <Button
              label="Bo'sh mutaxassisni topish"
              variant="outline"
              onPress={onFindSpecialist}
            />
          )}
        </View>
        <AiCard
          test={test}
          answers={answers}
          hasCrisis={hasCrisis}
          recommendation={recommendation.title}
          usesAi={usesAi}
          advice={advice}
          onAdvice={setAdvice}
        />
        {!hasCrisis && <AnswerOverview test={test} answers={answers} />}
        {crisisCard}
        <Text style={ui.muted}>{DISCLAIMER}</Text>
        <Button label="Qayta boshlash" variant="outline" onPress={() => setStage('intro')} />
        <Button label="Bosh sahifa" variant="secondary" onPress={onExit} />
      </Page>
    );
  }

  return (
    <SendForm
      isAboutChild={Boolean(test.isAboutChild)}
      hasCrisis={hasCrisis}
      onBack={() => setStage('result')}
      onSubmit={(contact) => onSubmit({ ...contact, test, answers, hasCrisis })}
    />
  );
}
