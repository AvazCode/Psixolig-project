import { Text, View } from 'react-native';
import { formatDay, type Booking } from './booking';
import type { PatientCase } from './logic';
import { ConfirmButton, CrisisBanner, Page, Tag, ui } from './ui';

type Props = {
  cases: PatientCase[];
  bookings: Booking[];
  onCancelBooking: (bookingId: number) => void;
  onDeleteAll: () => void;
};

// Shows the psychiatrist's advice only. The diagnosis is deliberately never rendered here.
export function MyRequestsScreen({ cases, bookings, onCancelBooking, onDeleteAll }: Props) {
  const isEmpty = cases.length === 0 && bookings.length === 0;

  return (
    <Page>
      <Text style={ui.title}>Arizalarim</Text>
      {isEmpty && (
        <View style={ui.card}>
          <Text style={ui.heading}>Hali ariza yo'q</Text>
          <Text style={ui.body}>
            Testdan o'tib, javoblaringizni psixiatrga yuboring yoki mutaxassis qabuliga yoziling.
          </Text>
        </View>
      )}
      {cases.some((item) => item.hasCrisis) && <CrisisBanner />}
      {bookings.map((item) => (
        <View key={`booking-${item.id}`} style={ui.card}>
          <View style={ui.row}>
            <Tag label="Qabul" />
          </View>
          <Text style={ui.heading}>
            {formatDay(item.day)}, soat {item.time}
          </Text>
          <Text style={ui.body}>{item.doctorName}</Text>
          <Text style={ui.muted}>
            {item.name}, {item.phone}
          </Text>
          <ConfirmButton
            label="Bekor qilish"
            confirmLabel="Ha, qabulni bekor qilish"
            onConfirm={() => onCancelBooking(item.id)}
          />
        </View>
      ))}
      {cases.map((item) => (
        <View key={`case-${item.id}`} style={ui.card}>
          <View style={ui.row}>
            <Tag label={item.review ? 'Javob keldi' : 'Javob kutilmoqda'} />
          </View>
          <Text style={ui.heading}>{item.test.title}</Text>
          {item.review ? (
            <>
              <Text style={ui.body}>Tavsiya: {item.review.decision}</Text>
              <Text style={ui.body}>{item.review.message}</Text>
              <Text style={ui.muted}>Tashxis masalasini psixiatr qabulda o'zi tushuntiradi.</Text>
            </>
          ) : (
            <Text style={ui.muted}>Psixiatr javobi shu yerda ko'rinadi.</Text>
          )}
        </View>
      ))}
      {!isEmpty && (
        <ConfirmButton
          label="Barcha ma'lumotlarimni o'chirish"
          confirmLabel="Ha, hammasini o'chirish"
          onConfirm={onDeleteAll}
        />
      )}
    </Page>
  );
}
