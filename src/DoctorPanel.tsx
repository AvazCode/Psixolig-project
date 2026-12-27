import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { formatDay, type Booking } from './booking';
import { ANSWER_OPTIONS, DOCTOR_DECISIONS } from './content';
import { getScore, sortCases, type PatientCase, type Review } from './logic';
import { Button, Chips, Field, FormError, Option, Page, Tag, ui } from './ui';
import { LIMITS, validateDoctorMessage } from './validation';

type Props = {
  cases: PatientCase[];
  bookings: Booking[]; // appointments with this doctor
  onReview: (caseId: number, review: Review) => void;
};

const FILTERS: { id: string; label: string; matches: (item: PatientCase) => boolean }[] = [
  { id: 'all', label: 'Barchasi', matches: () => true },
  { id: 'urgent', label: 'Shoshilinch', matches: (item) => item.hasCrisis && !item.review },
  { id: 'new', label: 'Yangi', matches: (item) => !item.review },
  { id: 'done', label: "Ko'rib chiqilgan", matches: (item) => Boolean(item.review) },
];

export function DoctorPanel({ cases, bookings, onReview }: Props) {
  const [openId, setOpenId] = useState<number | null>(null);
  const [filterId, setFilterId] = useState(FILTERS[0].id);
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

  const filter = FILTERS.find((item) => item.id === filterId) ?? FILTERS[0];
  const visible = sortCases(cases.filter(filter.matches));

  return (
    <Page>
      <Text style={ui.title}>Psixiatr paneli</Text>
      <Text style={ui.muted}>
        Demo: kirish ochiq. Haqiqiy ilovada faqat litsenziyasi tekshirilgan psixiatr kiradi.
      </Text>
      <Chips
        items={FILTERS.map((item) => ({
          id: item.id,
          label: `${item.label}: ${cases.filter(item.matches).length}`,
        }))}
        selected={filterId}
        onSelect={setFilterId}
      />
      {visible.length === 0 && <Text style={ui.body}>Bu bo'limda ariza yo'q.</Text>}
      {visible.map((item) => (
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
            {item.test.title}, ball: {getScore(item.answers)}
          </Text>
        </Pressable>
      ))}
      <Text style={ui.title}>Qabullar</Text>
      {bookings.length === 0 && <Text style={ui.body}>Hali qabulga yozilganlar yo'q.</Text>}
      {bookings.map((item) => (
        <View key={item.id} style={ui.card}>
          <Text style={ui.heading}>
            {formatDay(item.day)}, soat {item.time}
          </Text>
          <Text style={ui.body}>
            {item.name}, {item.phone}
          </Text>
        </View>
      ))}
    </Page>
  );
}

function describePatient(item: PatientCase): string {
  return `${item.name}, ${item.age} yosh`;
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
  const [showErrors, setShowErrors] = useState(false);
  const { test } = item;

  const errors = {
    decision: decision === '' ? 'Tavsiyani tanlang.' : null,
    message: validateDoctorMessage(message),
  };

  const save = () => {
    setShowErrors(true);
    if (errors.decision || errors.message) return;
    onSave({ diagnosis: diagnosis.trim(), decision, message: message.trim() });
  };

  return (
    <Page>
      <Text style={ui.title}>{describePatient(item)}</Text>
      {item.hasCrisis && (
        <View style={ui.row}>
          <Tag label="Shoshilinch: xavfsizlik savoliga «Ha»" danger />
        </View>
      )}
      <Text style={ui.body}>Telefon: {item.phone || "ko'rsatilmagan"}</Text>
      <View style={ui.card}>
        <Text style={ui.heading}>
          {test.title}, ball: {getScore(item.answers)}
        </Text>
        {test.isAiGenerated && <Text style={ui.muted}>Savollarni AI tuzgan.</Text>}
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
        <Text style={ui.heading}>Faqat psixiatr uchun</Text>
        <Field
          label="Tashxis (bemorga ko'rinmaydi)"
          value={diagnosis}
          onChange={setDiagnosis}
          maxLength={LIMITS.diagnosisMax}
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
        {showErrors && <FormError message={errors.decision} />}
        <Field
          label="Bemorga xabar"
          value={message}
          onChange={setMessage}
          maxLength={LIMITS.messageMax}
          error={showErrors ? errors.message : null}
          multiline
        />
      </View>
      <Button label="Saqlash va javob yuborish" onPress={save} />
      <Button label="Orqaga" variant="secondary" onPress={onBack} />
    </Page>
  );
}
