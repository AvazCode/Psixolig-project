import { useState } from 'react';
import { Text, View } from 'react-native';
import {
  formatDay,
  getAvailableDays,
  isSlotTaken,
  TIME_SLOTS,
  type Bookable,
  type Booking,
} from './booking';
import { Button, Chips, Field, FormError, Page, ui } from './ui';
import { cleanSpaces, formatPhone, LIMITS, validateName, validatePhone } from './validation';

type Props = {
  doctor: Bookable;
  bookings: Booking[];
  onBack: () => void;
  onBook: (booking: Omit<Booking, 'id'>) => void;
};

export function BookingScreen({ doctor, bookings, onBack, onBook }: Props) {
  const [days] = useState(() => getAvailableDays());
  const [day, setDay] = useState(days[0]);
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [showErrors, setShowErrors] = useState(false);

  const errors = {
    time: time === '' ? 'Vaqtni tanlang.' : null,
    name: validateName(name),
    phone: validatePhone(phone, true),
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const selectDay = (nextDay: string) => {
    setDay(nextDay);
    if (isSlotTaken(bookings, nextDay, time)) setTime('');
  };

  const submit = () => {
    setShowErrors(true);
    if (hasErrors) return;
    onBook({
      doctorId: doctor.id,
      doctorName: doctor.name,
      day,
      time,
      name: cleanSpaces(name),
      phone: formatPhone(phone),
    });
  };

  return (
    <Page>
      <Text style={ui.title}>Qabulga yozilish</Text>
      <Text style={ui.body}>
        {doctor.name}, {doctor.role}
      </Text>
      <View style={ui.card}>
        <Text style={ui.heading}>Kun</Text>
        <Chips
          items={days.map((item) => ({ id: item, label: formatDay(item) }))}
          selected={day}
          onSelect={selectDay}
        />
        <Text style={ui.heading}>Vaqt</Text>
        <Chips
          items={TIME_SLOTS.map((slot) => {
            const isTaken = isSlotTaken(bookings, day, slot);
            return { id: slot, label: isTaken ? `${slot} (band)` : slot, disabled: isTaken };
          })}
          selected={time}
          onSelect={setTime}
        />
        {showErrors && <FormError message={errors.time} />}
      </View>
      <View style={ui.card}>
        <Field
          label="Ismingiz"
          value={name}
          onChange={setName}
          maxLength={LIMITS.nameMax}
          error={showErrors ? errors.name : null}
        />
        <Field
          label="Telefon"
          value={phone}
          onChange={setPhone}
          keyboard="phone-pad"
          placeholder="+998 90 123 45 67"
          maxLength={20}
          error={showErrors ? errors.phone : null}
        />
        <Text style={ui.muted}>
          Demo: yozuv haqiqiy klinikaga bormaydi, faqat shu qurilmada saqlanadi.
        </Text>
      </View>
      <Button label="Yozilish" onPress={submit} />
      <Button label="Orqaga" variant="secondary" onPress={onBack} />
    </Page>
  );
}
