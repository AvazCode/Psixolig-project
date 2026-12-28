import { useState } from 'react';
import { Text, View } from 'react-native';
import { Chips, Field, Grid, Option, Page, ui } from '../components/ui';
import { getAdsFor } from '../core/ads';
import type { Booking } from '../core/booking';
import { getFreeTimes, toDate, toDayKey, type FreeTime } from '../core/schedule';
import { ALL_SPECIALISTS, SPECIALISTS, SPECIALTIES, type Specialist } from '../core/specialists';
import { Adverts, type AdvertsProps } from './Adverts';
import { SpecialistCard } from './SpecialistCard';

type Listed = { item: Specialist; freeTimes: FreeTime[] };

function getFirstFreeTime({ freeTimes }: Listed): number {
  const first = freeTimes.at(0);
  return first ? toDate(first.day, first.time).getTime() : Infinity;
}

const SORTS: { id: string; label: string; compare: (a: Listed, b: Listed) => number }[] = [
  {
    id: 'soonest',
    label: 'Eng yaqin vaqt',
    compare: (a, b) => {
      const [first, second] = [getFirstFreeTime(a), getFirstFreeTime(b)];
      return first === second ? 0 : first < second ? -1 : 1; // both can be Infinity
    },
  },
  { id: 'rating', label: 'Reyting', compare: (a, b) => b.item.rating - a.item.rating },
  { id: 'price', label: 'Arzonroq', compare: (a, b) => a.item.price - b.item.price },
];

type Props = AdvertsProps & {
  bookings: Booking[];
  favourites: string[];
  initialSpecialty: string;
  now: Date;
  onToggleFavourite: (specialistId: string) => void;
};

export function SpecialistsScreen(props: Props) {
  const { bookings, favourites, initialSpecialty, now, onToggleFavourite, ...advertsProps } = props;
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [sortId, setSortId] = useState(SORTS[0].id);
  const [search, setSearch] = useState('');
  const [isTodayOnly, setIsTodayOnly] = useState(false);
  const [isFavouritesOnly, setIsFavouritesOnly] = useState(false);

  const today = toDayKey(now);
  const query = search.trim().toLowerCase();
  const sort = SORTS.find((item) => item.id === sortId) ?? SORTS[0];

  const visible = SPECIALISTS.filter(
    (item) =>
      (specialty === ALL_SPECIALISTS || item.role === specialty) &&
      (!isFavouritesOnly || favourites.includes(item.id)) &&
      `${item.name} ${item.role} ${item.city} ${item.about}`.toLowerCase().includes(query),
  )
    .map((item) => ({ item, freeTimes: getFreeTimes(item, bookings, now) }))
    .filter(({ freeTimes }) => !isTodayOnly || freeTimes.some(({ day }) => day === today))
    .sort(sort.compare);

  return (
    <Page wide>
      <Text style={ui.title}>Mutaxassislar</Text>
      <Text style={ui.muted}>
        Demo: ismlar, reytinglar, narxlar va band vaqtlar o'ylab topilgan.
      </Text>
      <Adverts {...advertsProps} ads={getAdsFor(advertsProps.ads, 'specialists')} />
      <Field
        label="Qidirish"
        value={search}
        onChange={setSearch}
        placeholder="Shahar, mutaxassislik yoki mavzu"
        maxLength={40}
      />
      <Chips
        items={[ALL_SPECIALISTS, ...SPECIALTIES].map((item) => ({ id: item, label: item }))}
        selected={specialty}
        onSelect={setSpecialty}
      />
      <View style={ui.row}>
        <Option
          role="checkbox"
          label="Bugun bo'sh"
          selected={isTodayOnly}
          onPress={() => setIsTodayOnly(!isTodayOnly)}
        />
        <Option
          role="checkbox"
          label={`Saqlanganlar: ${favourites.length}`}
          selected={isFavouritesOnly}
          onPress={() => setIsFavouritesOnly(!isFavouritesOnly)}
        />
      </View>
      <Text style={ui.muted}>Saralash</Text>
      <Chips items={SORTS} selected={sortId} onSelect={setSortId} />
      {visible.length === 0 && (
        <View style={ui.card}>
          <Text style={ui.heading}>Mos mutaxassis topilmadi</Text>
          <Text style={ui.body}>Filtrlarni o'zgartirib ko'ring.</Text>
        </View>
      )}
      <Grid>
        {visible.map(({ item, freeTimes }) => (
          <SpecialistCard
            key={item.id}
            item={item}
            freeTimes={freeTimes}
            isFavourite={favourites.includes(item.id)}
            now={now}
            onToggleFavourite={() => onToggleFavourite(item.id)}
            onBook={advertsProps.onBook}
          />
        ))}
      </Grid>
    </Page>
  );
}
