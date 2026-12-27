import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DayPicker, SlotLegend, SlotPicker } from '../components/TimePicker';
import { Button, Chips, Field, FormError, Page, Tag, ui } from '../components/ui';
import {
  FORMAT_LABELS,
  getActiveBookings,
  type Bookable,
  type Booking,
  type BookingDraft,
  type BookingRequest,
} from '../core/booking';
import { formatPrice } from '../core/money';
import {
  formatDay,
  formatNearDay,
  getFreeTimes,
  getSlots,
  getUpcomingDays,
  isWorkDay,
  type VisitFormat,
} from '../core/schedule';
import { cleanSpaces, formatPhone, LIMITS, validateName, validatePhone } from '../core/validation';

type Props = {
  doctor: Bookable;
  request: BookingRequest;
  bookings: Booking[];
  now: Date;
  onBack: () => void;
  onBook: (draft: BookingDraft) => void;
};

export function BookingScreen({ doctor, request, bookings, now, onBack, onBook }: Props) {
  const movedBooking = bookings.find((item) => item.id === request.movedBookingId);
  const otherBookings = getActiveBookings(bookings).filter((item) => item !== movedBooking);
  const lastBooking = movedBooking ?? bookings.at(-1); // saves typing the contacts again
  const { formats } = doctor.schedule;

  const [day, setDay] = useState(
    () => request.day ?? getFreeTimes(doctor, otherBookings, now, 1).at(0)?.day ?? '',
  );
  const [time, setTime] = useState(request.time ?? '');
  const [format, setFormat] = useState<VisitFormat>(
    movedBooking && formats.includes(movedBooking.format) ? movedBooking.format : formats[0],
  );
  const [name, setName] = useState(lastBooking?.name ?? '');
  const [phone, setPhone] = useState(lastBooking?.phone ?? '');
  const [note, setNote] = useState(movedBooking?.note ?? '');
  const [showErrors, setShowErrors] = useState(false);

  const days = getUpcomingDays(now).map((item) => ({
    day: item,
    isWorkDay: isWorkDay(doctor.schedule, item),
    freeCount: getSlots(doctor, item, otherBookings, now).filter((slot) => slot.state === 'free')
      .length,
  }));
  const slots = day === '' ? [] : getSlots(doctor, day, otherBookings, now);
  // The chosen time can pass or be taken while the page is open.
  const isTimeFree = slots.some((slot) => slot.time === time && slot.state === 'free');

  const errors = {
    time: isTimeFree ? null : 'Vaqtni tanlang.',
    name: validateName(name),
    phone: validatePhone(phone, true),
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const submit = () => {
    setShowErrors(true);
    if (hasErrors) return;
    onBook({
      day,
      time,
      format,
      name: cleanSpaces(name),
      phone: formatPhone(phone),
      note: cleanSpaces(note),
    });
  };

  return (
    <Page onBack={onBack}>
      <Text style={ui.title}>{movedBooking ? "Qabulni ko'chirish" : 'Qabulga yozilish'}</Text>
      <Text style={ui.body}>
        {doctor.name}, {doctor.role}
      </Text>
      <View style={ui.row}>
        <Tag label={formatPrice(doctor.price)} />
        {doctor.isDemoBusy && <Tag label="Demo jadval" />}
      </View>
      {movedBooking && (
        <Text style={ui.muted}>
          Hozirgi vaqt: {formatDay(movedBooking.day)}, soat {movedBooking.time}
        </Text>
      )}

      {day === '' ? (
        <View style={ui.card}>
          <Text style={ui.heading}>Yaqin ikki haftada bo'sh vaqt yo'q</Text>
          <Text style={ui.body}>Boshqa mutaxassisni tanlang yoki keyinroq qarab ko'ring.</Text>
        </View>
      ) : (
        <>
          <View style={ui.card}>
            <Text style={ui.heading}>Kun</Text>
            <DayPicker days={days} selected={day} onSelect={setDay} />
            <Text style={ui.muted}>Kun ostidagi son: nechta bo'sh vaqt borligi.</Text>
          </View>
          <View style={ui.card}>
            <Text style={ui.heading}>Vaqt: {formatNearDay(day, now)}</Text>
            <SlotPicker slots={slots} selected={isTimeFree ? time : ''} onSelect={setTime} />
            <SlotLegend mineLabel="sizda qabul bor" />
            {showErrors && <FormError message={errors.time} />}
          </View>
          <View style={ui.card}>
            <Text style={ui.heading}>Qabul turi</Text>
            <Chips
              items={formats.map((item) => ({ id: item, label: FORMAT_LABELS[item] }))}
              selected={format}
              onSelect={(id) => setFormat(id as VisitFormat)}
            />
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
            <Field
              label="Izoh (ixtiyoriy)"
              value={note}
              onChange={setNote}
              placeholder="Masalan: birinchi marta kelyapman"
              maxLength={LIMITS.noteMax}
              multiline
            />
          </View>
          {isTimeFree && (
            <View style={[ui.card, ui.cardHighlight, styles.summary]}>
              <Text style={ui.muted}>Siz tanlagan vaqt</Text>
              <Text style={ui.heading}>
                {formatNearDay(day, now)}, {time}
              </Text>
              <Text style={ui.body}>
                {FORMAT_LABELS[format]}, {formatPrice(doctor.price)}
              </Text>
            </View>
          )}
          <Button label={movedBooking ? "Ko'chirish" : 'Yozilish'} onPress={submit} />
          <Text style={ui.muted}>
            Demo: yozuv haqiqiy klinikaga bormaydi, faqat shu qurilmada saqlanadi.
          </Text>
        </>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({ summary: { gap: 4 } });
