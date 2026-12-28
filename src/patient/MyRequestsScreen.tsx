import { Text, View } from 'react-native';
import { splitByTime, type Booking } from '../core/booking';
import type { PatientCase } from '../core/logic';
import { ConfirmButton, CrisisBanner, Page, Tag, ui } from '../components/ui';
import { VisitCard } from './VisitCard';

type Props = {
  cases: PatientCase[];
  bookings: Booking[];
  now: Date;
  hasOtherData: boolean; // saved specialists, moods or finished tasks
  canMove: (booking: Booking) => boolean;
  onMoveBooking: (booking: Booking) => void;
  onCancelBooking: (bookingId: number) => void;
  onDeleteAll: () => void;
};

// Shows the psychiatrist's advice only. The diagnosis is deliberately never rendered here.
export function MyRequestsScreen(props: Props) {
  const { cases, bookings, now, hasOtherData, canMove } = props;
  const { onMoveBooking, onCancelBooking, onDeleteAll } = props;
  const { upcoming, past } = splitByTime(bookings, now);
  const isEmpty = cases.length === 0 && bookings.length === 0;

  const renderVisit = (booking: Booking) => (
    <VisitCard
      key={`booking-${booking.id}`}
      booking={booking}
      now={now}
      onMove={canMove(booking) ? () => onMoveBooking(booking) : null}
      onCancel={() => onCancelBooking(booking.id)}
    />
  );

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
      {upcoming.map(renderVisit)}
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
      {past.map(renderVisit)}
      {(!isEmpty || hasOtherData) && (
        <ConfirmButton
          label="Barcha ma'lumotlarimni o'chirish"
          confirmLabel="Ha, hammasini o'chirish"
          onConfirm={onDeleteAll}
        />
      )}
    </Page>
  );
}
