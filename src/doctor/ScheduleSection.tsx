import { useState } from 'react';
import { Text, View } from 'react-native';
import { DayPicker, SlotLegend, SlotPicker } from '../components/TimePicker';
import { Button, Chips, Option, Page, ui } from '../components/ui';
import { FORMAT_LABELS, type Booking } from '../core/booking';
import {
  formatNearDay,
  getSlots,
  getUpcomingDays,
  isWorkDay,
  toDayKey,
  WEEK,
  type Schedule,
  type VisitFormat,
} from '../core/schedule';

type Props = {
  doctorId: string;
  schedule: Schedule;
  bookings: Booking[]; // active visits of this specialist
  now: Date;
  onChange: (change: Partial<Schedule>) => void;
};

const FORMATS: VisitFormat[] = ['clinic', 'online'];

// Every start hour is earlier than every end hour, so the range is always valid.
const START_HOURS = [7, 8, 9, 10, 11, 12];
const END_HOURS = [15, 16, 17, 18, 19, 20, 21];

function toHourItems(hours: number[]) {
  return hours.map((hour) => ({ id: String(hour), label: `${hour}:00` }));
}

function toggle<T>(items: T[], item: T): T[] {
  return items.includes(item) ? items.filter((other) => other !== item) : [...items, item];
}

export function ScheduleSection({ doctorId, schedule, bookings, now, onChange }: Props) {
  const calendar = { id: doctorId, schedule };
  const days = getUpcomingDays(now).map((day) => ({
    day,
    isWorkDay: isWorkDay(schedule, day),
    freeCount: getSlots(calendar, day, bookings, now).filter((slot) => slot.state === 'free')
      .length,
  }));
  const [selectedDay, setSelectedDay] = useState('');
  const selected =
    days.find((item) => item.day === selectedDay && item.isWorkDay) ??
    days.find((item) => item.freeCount > 0);
  const slots = selected ? getSlots(calendar, selected.day, bookings, now) : [];
  const totalFree = days.reduce((sum, item) => sum + item.freeCount, 0);

  const setClosed = (day: string, times: string[]) => {
    // Without this a day that has just been closed would give its place to the next open day,
    // and a second press would close that one too.
    setSelectedDay(day);
    const today = toDayKey(now);
    const upcoming = Object.entries(schedule.closed).filter(([key]) => key >= today);
    onChange({ closed: { ...Object.fromEntries(upcoming), [day]: times } });
  };

  return (
    <Page>
      <Text style={ui.title}>Ish jadvali</Text>
      <Text style={ui.body}>
        Bemorlar faqat siz ochiq qoldirgan vaqtlarga yoziladi. O'zgarishlar darhol saqlanadi.
      </Text>

      <View style={ui.card}>
        <Text style={ui.heading}>Ish kunlari</Text>
        <View style={ui.row}>
          {WEEK.map(({ day, label }) => (
            <Option
              key={day}
              role="checkbox"
              label={label}
              selected={schedule.workDays.includes(day)}
              onPress={() => onChange({ workDays: toggle(schedule.workDays, day) })}
            />
          ))}
        </View>
        <Text style={ui.heading}>Ish boshlanishi</Text>
        <Chips
          items={toHourItems(START_HOURS)}
          selected={String(schedule.startHour)}
          onSelect={(hour) => onChange({ startHour: Number(hour) })}
        />
        <Text style={ui.heading}>Ish tugashi</Text>
        <Chips
          items={toHourItems(END_HOURS)}
          selected={String(schedule.endHour)}
          onSelect={(hour) => onChange({ endHour: Number(hour) })}
        />
        <Text style={ui.muted}>Tushlik: 13:00 dan 14:00 gacha, bu vaqtga yozilib bo'lmaydi.</Text>
        <Text style={ui.heading}>Qabul turi</Text>
        <View style={ui.row}>
          {FORMATS.map((format) => (
            <Option
              key={format}
              role="checkbox"
              label={FORMAT_LABELS[format]}
              selected={schedule.formats.includes(format)}
              onPress={() => {
                const formats = toggle(schedule.formats, format);
                if (formats.length > 0) onChange({ formats });
              }}
            />
          ))}
        </View>
      </View>

      <View style={ui.card}>
        <Text style={ui.heading}>Bo'sh vaqtlar: {totalFree} ta</Text>
        <DayPicker
          days={days}
          selected={selected?.day ?? ''}
          onSelect={setSelectedDay}
          canSelectFull
        />
        {selected ? (
          <>
            <Text style={ui.heading}>{formatNearDay(selected.day, now)}</Text>
            <Text style={ui.muted}>Vaqtni yopish yoki ochish uchun ustiga bosing.</Text>
            <SlotPicker
              slots={slots}
              canSelectBusy
              onSelect={(time) =>
                setClosed(selected.day, toggle(schedule.closed[selected.day] ?? [], time))
              }
            />
            <SlotLegend mineLabel="bemor yozilgan" />
            <Button
              label={selected.freeCount > 0 ? 'Kunni yopish' : 'Kunni ochish'}
              variant="outline"
              onPress={() =>
                setClosed(
                  selected.day,
                  selected.freeCount > 0 ? slots.map((slot) => slot.time) : [],
                )
              }
            />
          </>
        ) : (
          <Text style={ui.body}>Ochiq vaqt yo'q. Ish kunlarini belgilang.</Text>
        )}
      </View>
    </Page>
  );
}
