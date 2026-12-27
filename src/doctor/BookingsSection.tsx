import { Text, View } from 'react-native';
import { formatDay, type Booking } from '../booking';
import { Page, ui } from '../ui';

export function BookingsSection({ bookings }: { bookings: Booking[] }) {
  const sorted = [...bookings].sort((a, b) =>
    `${a.day} ${a.time}`.localeCompare(`${b.day} ${b.time}`),
  );
  return (
    <Page>
      <Text style={ui.title}>Qabullar</Text>
      {sorted.length === 0 && <Text style={ui.body}>Hali qabulga yozilganlar yo'q.</Text>}
      {sorted.map((item) => (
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
