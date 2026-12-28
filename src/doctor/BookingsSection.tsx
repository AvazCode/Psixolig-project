import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Chips, ConfirmButton, Page, Tag, ui } from '../components/ui';
import {
  FORMAT_LABELS,
  isTimeTaken,
  splitByTime,
  STATUS_LABELS,
  type Booking,
  type BookingStatus,
} from '../core/booking';
import { formatNearDay } from '../core/schedule';

type Props = {
  bookings: Booking[];
  now: Date;
  onSetStatus: (bookingId: number, status: BookingStatus) => void;
};

export function BookingsSection({ bookings, now, onSetStatus }: Props) {
  const [filterId, setFilterId] = useState('upcoming');
  const { upcoming, past } = splitByTime(bookings, now);
  const visible = filterId === 'past' ? past : upcoming;

  return (
    <Page>
      <Text style={ui.title}>Qabullar</Text>
      <Chips
        items={[
          { id: 'upcoming', label: `Kelgusi: ${upcoming.length}` },
          { id: 'past', label: `O'tgan: ${past.length}` },
        ]}
        selected={filterId}
        onSelect={setFilterId}
      />
      {visible.length === 0 && (
        <Text style={ui.body}>
          {filterId === 'past' ? "O'tgan qabullar yo'q." : "Hali qabulga yozilganlar yo'q."}
        </Text>
      )}
      {visible.map((item) => (
        <View key={item.id} style={ui.card}>
          <View style={ui.row}>
            <Tag label={STATUS_LABELS[item.status]} danger={item.status === 'declined'} />
            <Tag label={FORMAT_LABELS[item.format]} />
          </View>
          <Text style={ui.heading}>
            {formatNearDay(item.day, now)}, soat {item.time}
          </Text>
          <Text style={ui.body}>
            {item.name}, {item.phone}
          </Text>
          {item.note !== '' && <Text style={ui.muted}>Izoh: {item.note}</Text>}
          {filterId === 'upcoming' &&
            item.status !== 'confirmed' &&
            (isTimeTaken(item, bookings) ? (
              <Text style={ui.muted}>Bu vaqtga boshqa qabul yozilgan.</Text>
            ) : (
              <Button label="Tasdiqlash" onPress={() => onSetStatus(item.id, 'confirmed')} />
            ))}
          {filterId === 'upcoming' && item.status !== 'declined' && (
            <ConfirmButton
              label="Rad etish"
              confirmLabel="Ha, qabulni rad etish"
              onConfirm={() => onSetStatus(item.id, 'declined')}
            />
          )}
        </View>
      ))}
    </Page>
  );
}
