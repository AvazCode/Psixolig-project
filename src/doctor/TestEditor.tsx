import { useState } from 'react';
import { Text, View } from 'react-native';
import { AiSettings } from '../components/AiSettings';
import { generateQuestions, getAiErrorMessage, useIsAiConfigured } from '../core/ai';
import {
  ADULT_CRISIS_QUESTION,
  ANSWER_OPTIONS,
  CHILD_CRISIS_QUESTION,
  type Question,
  type Test,
} from '../core/content';
import { Button, Chips, Field, FormError, Page, ui } from '../components/ui';
import { cleanSpaces, LIMITS, validateQuestion, validateText } from '../core/validation';

type Props = {
  test: Test | null; // null when a new section is being created
  otherTitles: string[];
  onBack: () => void;
  onSave: (test: Test) => void;
};

type Row = Question & { key: number };

const AI_QUESTION_COUNT = 5;
const AUDIENCES = [
  { id: 'adult', label: "Kattalar o'zi haqida" },
  { id: 'child', label: 'Ota-ona farzandi haqida' },
];

let lastRowKey = 0;
function createRow(question: Question = { text: '', topic: '' }): Row {
  lastRowKey += 1;
  return { ...question, key: lastRowKey };
}

export function TestEditor({ test, otherTitles, onBack, onSave }: Props) {
  const isAiConfigured = useIsAiConfigured();
  const [isAiSettingsOpen, setIsAiSettingsOpen] = useState(false);
  const [title, setTitle] = useState(test?.title ?? '');
  const [description, setDescription] = useState(test?.description ?? '');
  const [audience, setAudience] = useState(test?.isAboutChild ? 'child' : 'adult');
  const [rows, setRows] = useState<Row[]>(() =>
    test
      ? test.questions.map((question) => createRow(question))
      : Array.from({ length: LIMITS.questionsMin }, () => createRow()),
  );
  const [showErrors, setShowErrors] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const isAboutChild = audience === 'child';
  const crisisQuestion = isAboutChild ? CHILD_CRISIS_QUESTION : ADULT_CRISIS_QUESTION;
  const isTitleUsed = otherTitles.some(
    (item) => item.toLowerCase() === cleanSpaces(title).toLowerCase(),
  );
  const titleError =
    validateText(title, "Bo'lim nomi", 3, LIMITS.titleMax) ??
    (isTitleUsed ? "Bunday nomli bo'lim bor." : null);
  const descriptionError = validateText(description, 'Tavsif', 5, LIMITS.descriptionMax);
  const rowErrors = rows.map((row, index) =>
    validateQuestion(
      row.text,
      rows.slice(0, index).map((item) => item.text),
    ),
  );
  const canAddRow = rows.length < LIMITS.questionsMax;

  const changeRow = (key: number, change: Partial<Question>) => {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)));
  };

  const buildTest = (): Test => ({
    id: test?.id ?? `custom-${Date.now()}`,
    title: cleanSpaces(title),
    description: cleanSpaces(description),
    crisisQuestion,
    isAboutChild,
    isHidden: test?.isHidden ?? false,
    questions: rows
      .filter((row) => row.text.trim() !== '')
      .map((row) => {
        const text = cleanSpaces(row.text);
        return { text, topic: cleanSpaces(row.topic) || `«${text.replace(/\?$/, '')}»` };
      }),
  });

  const addAiQuestions = async () => {
    if (titleError || descriptionError) {
      setAiError("Avval bo'lim nomi va tavsifini to'g'ri yozing.");
      return;
    }
    setIsGenerating(true);
    setAiError(null);
    try {
      const questions = await generateQuestions(buildTest(), AI_QUESTION_COUNT);
      // Rows written by hand while the AI was working are kept.
      setRows((current) => {
        const written = current.filter((row) => row.text.trim() !== '');
        return [...written, ...questions.map((question) => createRow(question))].slice(
          0,
          LIMITS.questionsMax,
        );
      });
    } catch (reason) {
      setAiError(getAiErrorMessage(reason));
    } finally {
      setIsGenerating(false);
    }
  };

  const save = () => {
    setShowErrors(true);
    if (titleError || descriptionError || rowErrors.some(Boolean)) return;
    onSave(buildTest());
  };

  // Shown in place of the form, whose unsaved text stays in the state above.
  if (isAiSettingsOpen) return <AiSettings onBack={() => setIsAiSettingsOpen(false)} />;

  return (
    <Page onBack={onBack}>
      <Text style={ui.title}>{test ? "Bo'limni tahrirlash" : "Yangi bo'lim"}</Text>
      <View style={ui.card}>
        <Field
          label="Bo'lim nomi"
          value={title}
          onChange={setTitle}
          placeholder="Masalan: Uyqu"
          maxLength={LIMITS.titleMax}
          error={showErrors ? titleError : null}
        />
        <Field
          label="Tavsif"
          value={description}
          onChange={setDescription}
          placeholder="Masalan: Uyqu sifati va dam olish haqida"
          maxLength={LIMITS.descriptionMax}
          error={showErrors ? descriptionError : null}
        />
        <Text style={ui.muted}>Kim javob beradi</Text>
        <Chips items={AUDIENCES} selected={audience} onSelect={setAudience} />
      </View>

      <Text style={ui.heading}>
        Savollar: {rows.length} / {LIMITS.questionsMax}
      </Text>
      <Text style={ui.muted}>
        Javoblar doim bir xil: {ANSWER_OPTIONS.map((option) => option.label).join(', ')}. Savolni
        shunday yozingki, tez-tez uchrashi yomonroq holatni bildirsin.
      </Text>
      <View style={[ui.card, ui.cardHighlight]}>
        <Text style={ui.body}>
          AI bo'lim nomi va tavsifi asosida {AI_QUESTION_COUNT} ta savol taklif qiladi. Saqlashdan
          oldin ularni o'qib, tuzating.
        </Text>
        <FormError message={aiError} />
        {isAiConfigured && (
          <Button
            label={isGenerating ? 'AI savol tuzmoqda...' : 'AI savol taklif qilsin'}
            variant="outline"
            disabled={isGenerating || !canAddRow}
            onPress={addAiQuestions}
          />
        )}
        <Button
          label={isAiConfigured ? 'AI sozlamalari' : "AI'ni ulash"}
          variant={isAiConfigured ? 'secondary' : 'outline'}
          disabled={isGenerating}
          onPress={() => {
            setAiError(null);
            setIsAiSettingsOpen(true);
          }}
        />
      </View>
      {rows.map((row, index) => (
        <View key={row.key} style={ui.card}>
          <Field
            label={`${index + 1}-savol`}
            value={row.text}
            onChange={(text) => changeRow(row.key, { text })}
            maxLength={LIMITS.questionMax}
            error={showErrors ? rowErrors[index] : null}
          />
          <Field
            label={`${index + 1}-savol belgisi (ixtiyoriy, masalan: uyqu muammosi)`}
            value={row.topic}
            onChange={(topic) => changeRow(row.key, { topic })}
            maxLength={LIMITS.topicMax}
          />
          {rows.length > LIMITS.questionsMin && (
            <Button
              label="Savolni olib tashlash"
              variant="secondary"
              onPress={() => setRows((current) => current.filter((item) => item.key !== row.key))}
            />
          )}
        </View>
      ))}
      <Button
        label="+ Savol qo'shish"
        variant="outline"
        disabled={!canAddRow}
        onPress={() => setRows((current) => [...current, createRow()])}
      />
      <View style={ui.card}>
        <Text style={ui.muted}>Oxirgi savol, doim qo'shiladi va o'zgartirilmaydi</Text>
        <Text style={ui.body}>{crisisQuestion}</Text>
      </View>
      <Button label="Bo'limni saqlash" disabled={isGenerating} onPress={save} />
      <Button label="Bekor qilish" variant="secondary" onPress={onBack} />
    </Page>
  );
}
