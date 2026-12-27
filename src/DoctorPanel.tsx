import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ANSWER_OPTIONS, DOCTOR_DECISIONS } from './content';
import { getScore, getTest, sortCases, type PatientCase, type Review } from './logic';
import { Button, Field, Option, Page, Tag, ui } from './ui';

type Props = {
  cases: PatientCase[];
  onReview: (caseId: number, review: Review) => void;
};

export function DoctorPanel({ cases, onReview }: Props) {
  const [openId, setOpenId] = useState<number | null>(null);
  const openCase = cases.find((item) => item.id === openId);

  if (openCase) {
    return (
      <CaseDetails
        item={openCase}
        onBack={() => setOpenId(null)}
        onSave={(review) => {
          onReview(openCase.id, review);
          setOpenId(null);
        }}
      />
    );
  }

  return (
    <Page>
      <Text style={ui.title}>Psixiatr paneli</Text>
      <Text style={ui.muted}>
        Demo: kirish ochiq. Haqiqiy ilovada faqat litsenziyasi tekshirilgan psixiatr kiradi.
      </Text>
      {sortCases(cases).map((item) => (
        <Pressable
          key={item.id}
          accessibilityRole="button"
          onPress={() => setOpenId(item.id)}
          style={({ pressed }) => [ui.card, pressed && ui.pressed]}
        >
          <View style={ui.row}>
            {item.hasCrisis && <Tag label="Shoshilinch" danger />}
            <Tag label={item.review ? "Ko'rib chiqilgan" : 'Yangi'} />
          </View>
          <Text style={ui.heading}>{describePatient(item)}</Text>
          <Text style={ui.muted}>
            {getTest(item.testId).title}, ball: {getScore(item.answers)}
          </Text>
        </Pressable>
      ))}
    </Page>
  );
}

function describePatient(item: PatientCase): string {
  return item.age ? `${item.name}, ${item.age} yosh` : item.name;
}

type CaseDetailsProps = {
  item: PatientCase;
  onBack: () => void;
  onSave: (review: Review) => void;
};

function CaseDetails({ item, onBack, onSave }: CaseDetailsProps) {
  const [diagnosis, setDiagnosis] = useState(item.review?.diagnosis ?? '');
  const [decision, setDecision] = useState(item.review?.decision ?? '');
  const [message, setMessage] = useState(item.review?.message ?? '');
  const test = getTest(item.testId);

  return (
    <Page>
      <Text style={ui.title}>{describePatient(item)}</Text>
      {item.hasCrisis && (
        <View style={ui.row}>
          <Tag label="Shoshilinch: xavfsizlik savoliga «Ha»" danger />
        </View>
      )}
      <View style={ui.card}>
        <Text style={ui.heading}>
          {test.title}, ball: {getScore(item.answers)}
        </Text>
        {test.questions.map((question, index) => (
          <View key={question.text}>
            <Text style={ui.muted}>{question.text}</Text>
            <Text style={ui.body}>{ANSWER_OPTIONS[item.answers[index]].label}</Text>
          </View>
        ))}
        <View>
          <Text style={ui.muted}>{test.crisisQuestion}</Text>
          <Text style={ui.body}>{item.hasCrisis ? 'Ha' : "Yo'q"}</Text>
        </View>
      </View>
      <View style={ui.card}>
        <Text style={ui.heading}>🔒 Faqat psixiatr uchun</Text>
        <Field
          label="Tashxis (bemorga ko'rinmaydi)"
          value={diagnosis}
          onChange={setDiagnosis}
          multiline
        />
      </View>
      <View style={ui.card}>
        <Text style={ui.heading}>Bemorga javob</Text>
        {DOCTOR_DECISIONS.map((option) => (
          <Option
            key={option}
            label={option}
            selected={decision === option}
            onPress={() => setDecision(option)}
          />
        ))}
        <Field label="Bemorga xabar" value={message} onChange={setMessage} multiline />
      </View>
      <Button
        label="Saqlash va javob yuborish"
        disabled={decision === ''}
        onPress={() => onSave({ diagnosis: diagnosis.trim(), decision, message: message.trim() })}
      />
      <Button label="Orqaga" variant="secondary" onPress={onBack} />
    </Page>
  );
}
