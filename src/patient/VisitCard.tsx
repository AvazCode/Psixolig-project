import { Text, View } from 'react-native';
import { Button, ConfirmButton, Tag, ui } from '../components/ui';
import { FORMAT_LABELS, STATUS_LABELS, type Booking } from '../core/booking';
import { formatDay, formatTimeLeft, isPast } from '../core/schedule';

type Props = {
  booking: Booking;
  now: Date;
  onMove: (() => void) | null; // null when the specialist no longer exists
  onCancel: () => void;
};

export function VisitCard({ booking, now, onMove, onCancel }: Props) {
  const { day, time, status, format, doctorName, name, phone, note } = booking;
  const isOver = isPast(day, time, now);
  const isDeclined = status === 'declined';

  return (
    <View style={ui.card}>
      <View style={ui.row}>
        <Tag label="Qabul" />
        <Tag label={isOver ? "O'tgan" : STATUS_LABELS[status]} danger={isDeclined && !isOver} />
        {!isOver && !isDeclined && <Text style={ui.muted}>{formatTimeLeft(day, time, now)}</Text>}
      </View>
      <Text style={ui.heading}>
        {formatDay(day)}, soat {time}
      </Text>
      <Text style={ui.body}>
        {doctorName}, {FORMAT_LABELS[format].toLowerCase()}
      </Text>
      <Text style={ui.muted}>
        {name}, {phone}
      </Text>
      {note !== '' && <Text style={ui.muted}>Izoh: {note}</Text>}
      {isDeclined && !isOver && (
        <Text style={ui.body}>Mutaxassis bu vaqtda qabul qila olmaydi. Boshqa vaqt tanlang.</Text>
      )}
      {!isOver && onMove && (
        <Button label="Boshqa vaqtga ko'chirish" variant="outline" onPress={onMove} />
      )}
      <ConfirmButton
        label={isOver ? "O'chirish" : 'Bekor qilish'}
        confirmLabel={isOver ? "Ha, ro'yxatdan o'chirish" : 'Ha, qabulni bekor qilish'}
        onConfirm={onCancel}
      />
    </View>
  );
}
