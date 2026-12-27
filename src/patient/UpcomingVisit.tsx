import { Text, View } from 'react-native';
import { Button, Tag, ui } from '../components/ui';
import { FORMAT_LABELS, STATUS_LABELS, type Booking } from '../core/booking';
import { formatNearDay, formatTimeLeft } from '../core/schedule';

type Props = { booking: Booking; now: Date; onOpen: () => void };

export function UpcomingVisit({ booking, now, onOpen }: Props) {
  const { day, time, doctorName, format, status } = booking;
  return (
    <View style={[ui.card, ui.cardHighlight]}>
      <View style={ui.row}>
        <Tag label="Keyingi qabulingiz" />
        <Text style={ui.muted}>{formatTimeLeft(day, time, now)}</Text>
      </View>
      <Text style={ui.heading}>
        {formatNearDay(day, now)}, soat {time}
      </Text>
      <Text style={ui.body}>
        {doctorName}, {FORMAT_LABELS[format].toLowerCase()}. {STATUS_LABELS[status]}.
      </Text>
      <Button label="Qabullarimni ko'rish" variant="outline" onPress={onOpen} />
    </View>
  );
}
