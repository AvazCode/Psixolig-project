import { useState } from 'react';
import { Text, View } from 'react-native';
import { getMonthlyIncome, PLACEMENTS, type Ad, type AdDraft, type AdPlacement } from '../core/ads';
import { AdCard } from '../components/AdCard';
import { formatMoney } from '../core/money';
import { SPECIALTIES } from '../core/specialists';
import { Button, Chips, ConfirmButton, Field, FormError, Page, Tag, ui } from '../components/ui';
import {
  cleanSpaces,
  formatPhone,
  LIMITS,
  validateAdText,
  validateFee,
  validateName,
  validatePhone,
  validateText,
} from '../core/validation';

type Props = {
  ads: Ad[];
  onSave: (draft: AdDraft, adId: number | null) => void;
  onToggle: (adId: number) => void;
  onDelete: (adId: number) => void;
};

const SPECIALTY_ITEMS = SPECIALTIES.map((item) => ({ id: item, label: item }));

export function AdsSection({ ads, onSave, onToggle, onDelete }: Props) {
  const [editing, setEditing] = useState<Ad | 'new' | null>(null);

  if (editing) {
    const ad = editing === 'new' ? null : editing;
    return (
      <AdEditor
        ad={ad}
        onBack={() => setEditing(null)}
        onSave={(draft) => {
          onSave(draft, ad?.id ?? null);
          setEditing(null);
        }}
      />
    );
  }

  return (
    <Page wide>
      <Text style={ui.title}>Reklama</Text>
      <Text style={ui.body}>
        Oylik tushum: {formatMoney(getMonthlyIncome(ads))} ({ads.filter((ad) => ad.isActive).length}{' '}
        ta faol reklama)
      </Text>
      <Button label="+ Reklama qo'shish" onPress={() => setEditing('new')} />
      {ads.length === 0 && <Text style={ui.body}>Hali reklama yo'q.</Text>}
      {ads.map((ad) => (
        <View key={ad.id} style={ui.card}>
          <View style={ui.row}>
            <Tag label={ad.isActive ? 'Faol' : "To'xtatilgan"} />
            <Tag label={PLACEMENTS.find((item) => item.id === ad.placement)?.label ?? ''} />
          </View>
          <Text style={ui.heading}>{ad.advertiser}</Text>
          <Text style={ui.body}>{ad.text}</Text>
          <Text style={ui.muted}>
            {ad.views} marta ko'rilgan, {ad.clicks} marta bosilgan, {formatMoney(ad.monthlyFee)} /
            oy
          </Text>
          <View style={ui.row}>
            <Button label="Tahrirlash" variant="outline" onPress={() => setEditing(ad)} />
            <Button
              label={ad.isActive ? "To'xtatish" : 'Yoqish'}
              variant="secondary"
              onPress={() => onToggle(ad.id)}
            />
            <ConfirmButton
              label="O'chirish"
              confirmLabel="Ha, reklamani o'chirish"
              onConfirm={() => onDelete(ad.id)}
            />
          </View>
        </View>
      ))}
      <Text style={ui.muted}>
        Demo: to'lov haqiqatda olinmaydi. Reklama test va natija sahifalarida ko'rsatilmaydi.
      </Text>
    </Page>
  );
}

type AdEditorProps = { ad: Ad | null; onBack: () => void; onSave: (draft: AdDraft) => void };

function AdEditor({ ad, onBack, onSave }: AdEditorProps) {
  const [advertiser, setAdvertiser] = useState(ad?.advertiser ?? '');
  const [specialty, setSpecialty] = useState(ad?.specialty ?? '');
  const [city, setCity] = useState(ad?.city ?? '');
  const [phone, setPhone] = useState(ad?.phone ?? '');
  const [text, setText] = useState(ad?.text ?? '');
  const [fee, setFee] = useState(ad ? String(ad.monthlyFee) : '');
  const [placement, setPlacement] = useState<AdPlacement>(ad?.placement ?? 'both');
  const [showErrors, setShowErrors] = useState(false);

  const errors = {
    advertiser: validateName(advertiser),
    specialty: specialty === '' ? 'Mutaxassislikni tanlang.' : null,
    city: validateText(city, 'Shahar', 3, LIMITS.cityMax),
    phone: validatePhone(phone, false),
    text: validateAdText(text),
    fee: validateFee(fee),
  };
  const visible = showErrors ? errors : null;

  const draft: AdDraft = {
    advertiser: cleanSpaces(advertiser),
    specialty,
    city: cleanSpaces(city),
    phone: formatPhone(phone),
    text: cleanSpaces(text),
    monthlyFee: Number(fee.replace(/\s/g, '')) || 0,
    placement,
  };

  const save = () => {
    setShowErrors(true);
    if (Object.values(errors).some(Boolean)) return;
    onSave(draft);
  };

  return (
    <Page onBack={onBack}>
      <Text style={ui.title}>{ad ? 'Reklamani tahrirlash' : 'Yangi reklama'}</Text>
      <View style={ui.card}>
        <Field
          label="Reklama beruvchi"
          value={advertiser}
          onChange={setAdvertiser}
          maxLength={LIMITS.nameMax}
          error={visible?.advertiser}
        />
        <Text style={ui.muted}>Mutaxassislik</Text>
        <Chips items={SPECIALTY_ITEMS} selected={specialty} onSelect={setSpecialty} />
        <FormError message={visible?.specialty ?? null} />
        <Field
          label="Shahar"
          value={city}
          onChange={setCity}
          maxLength={LIMITS.cityMax}
          error={visible?.city}
        />
        <Field
          label="Reklama telefoni (ixtiyoriy)"
          value={phone}
          onChange={setPhone}
          keyboard="phone-pad"
          placeholder="+998 90 123 45 67"
          maxLength={20}
          error={visible?.phone}
        />
        <Field
          label="Reklama matni"
          value={text}
          onChange={setText}
          maxLength={LIMITS.adTextMax}
          error={visible?.text}
          multiline
        />
      </View>
      <View style={ui.card}>
        <Text style={ui.muted}>Qayerda ko'rinadi</Text>
        <Chips
          items={PLACEMENTS}
          selected={placement}
          onSelect={(id) => setPlacement(id as AdPlacement)}
        />
        <Field
          label="Oylik to'lov, so'm"
          value={fee}
          onChange={setFee}
          keyboard="number-pad"
          placeholder="500000"
          maxLength={12}
          error={visible?.fee}
        />
      </View>
      <Text style={ui.heading}>Ko'rinishi</Text>
      <AdCard
        advertiser={draft.advertiser || 'Reklama beruvchi'}
        specialty={[draft.specialty, draft.city].filter(Boolean).join(', ')}
        text={draft.text || 'Reklama matni shu yerda chiqadi.'}
        phone={draft.phone}
      />
      <Button label="Reklamani saqlash" onPress={save} />
      <Button label="Bekor qilish" variant="secondary" onPress={onBack} />
    </Page>
  );
}
