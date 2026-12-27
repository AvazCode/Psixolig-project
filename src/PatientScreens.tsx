import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import {
  ALL_SPECIALISTS,
  DISCLAIMER,
  FEATURED_DOCTOR,
  SPECIALIST_FILTERS,
  SPECIALISTS,
  TESTS,
  type Test,
} from './content';
import { getTest, type PatientCase } from './logic';
import { Button, CrisisBanner, Page, Tag, ui } from './ui';

function BookingButton() {
  const [isRequested, setIsRequested] = useState(false);
  return (
    <Button
      label={isRequested ? "✓ So'rov qabul qilindi (demo)" : 'Qabulga yozilish'}
      disabled={isRequested}
      onPress={() => setIsRequested(true)}
    />
  );
}

function FeaturedDoctorAd() {
  return (
    <View style={[ui.card, ui.cardHighlight]}>
      <View style={ui.row}>
        <Tag label="Reklama" />
      </View>
      <Text style={ui.heading}>🩺 {FEATURED_DOCTOR.name}</Text>
      <Text style={ui.body}>{FEATURED_DOCTOR.role}</Text>
      <Text style={ui.muted}>{FEATURED_DOCTOR.details}</Text>
      <BookingButton />
    </View>
  );
}

export function HomeScreen({ onStart }: { onStart: (test: Test) => void }) {
  return (
    <Page>
      <Text style={ui.title}>O'zingizni qanday his qilyapsiz?</Text>
      <Text style={ui.body}>
        Testni tanlang va psixiatr maslahati kerak yoki yo'qligi bo'yicha tavsiya oling.
      </Text>
      {TESTS.map((test) => (
        <Pressable
          key={test.id}
          accessibilityRole="button"
          onPress={() => onStart(test)}
          style={({ pressed }) => [ui.card, pressed && ui.pressed]}
        >
          <Text style={ui.heading}>
            {test.icon} {test.title}
          </Text>
          <Text style={ui.muted}>{test.description}</Text>
        </Pressable>
      ))}
      <FeaturedDoctorAd />
      <Text style={ui.muted}>{DISCLAIMER}</Text>
    </Page>
  );
}

export function SpecialistsScreen() {
  const [filter, setFilter] = useState(ALL_SPECIALISTS);
  const visible = SPECIALISTS.filter((item) => filter === ALL_SPECIALISTS || item.role === filter);

  return (
    <Page>
      <Text style={ui.title}>Mutaxassislar</Text>
      <Text style={ui.muted}>Demo: ismlar, reytinglar va sharhlar soni o'ylab topilgan.</Text>
      <View style={ui.row}>
        {SPECIALIST_FILTERS.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: item === filter }}
            onPress={() => setFilter(item)}
            style={[ui.option, item === filter && ui.optionSelected]}
          >
            <Text style={[ui.muted, item === filter && ui.optionTextSelected]}>{item}</Text>
          </Pressable>
        ))}
      </View>
      <FeaturedDoctorAd />
      {visible.map((item) => (
        <View key={item.id} style={ui.card}>
          <View style={ui.row}>
            <Tag label={`⭐ ${item.rating.toFixed(1)} (${item.reviews} sharh)`} />
            {item.isAd && <Tag label="Reklama" />}
          </View>
          <Text style={ui.heading}>{item.name}</Text>
          <Text style={ui.muted}>
            {item.role}, {item.city}
          </Text>
          <BookingButton />
        </View>
      ))}
    </Page>
  );
}

// Shows the psychiatrist's advice only. The diagnosis is deliberately never rendered here.
export function MyRequestsScreen({ cases }: { cases: PatientCase[] }) {
  return (
    <Page>
      <Text style={ui.title}>Arizalarim</Text>
      {cases.length === 0 && (
        <Text style={ui.body}>
          Hali ariza yo'q. Testdan o'ting va javoblaringizni psixiatrga yuboring.
        </Text>
      )}
      {cases.some((item) => item.hasCrisis) && <CrisisBanner />}
      {cases.map((item) => (
        <View key={item.id} style={ui.card}>
          <View style={ui.row}>
            <Tag label={item.review ? 'Javob keldi' : 'Javob kutilmoqda'} />
          </View>
          <Text style={ui.heading}>{getTest(item.testId).title}</Text>
          {item.review ? (
            <>
              <Text style={ui.body}>Tavsiya: {item.review.decision}</Text>
              {item.review.message !== '' && <Text style={ui.body}>{item.review.message}</Text>}
              <Text style={ui.muted}>Tashxis masalasini psixiatr qabulda o'zi tushuntiradi.</Text>
            </>
          ) : (
            <Text style={ui.muted}>Psixiatr javobi shu yerda ko'rinadi.</Text>
          )}
        </View>
      ))}
    </Page>
  );
}
