import { useState } from 'react';
import { Text, View } from 'react-native';
import type { Profile } from '../core/content';
import { Button, ConfirmButton, Field, Page, ui } from '../components/ui';
import { cleanSpaces, LIMITS, validateFee, validateName, validateText } from '../core/validation';

type Props = { profile: Profile; onSave: (profile: Profile) => void; onReset: () => void };

export function ProfileSection({ profile, onSave, onReset }: Props) {
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [price, setPrice] = useState(String(profile.price));
  const [details, setDetails] = useState(profile.details);
  const [showErrors, setShowErrors] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const errors = {
    name: validateName(name),
    role: validateText(role, 'Mutaxassislik', 3, LIMITS.roleMax),
    price: validateFee(price),
    details: validateText(details, "Qo'shimcha ma'lumot", 5, LIMITS.adTextMax),
  };

  const save = () => {
    setShowErrors(true);
    if (Object.values(errors).some(Boolean)) return;
    onSave({
      ...profile,
      name: cleanSpaces(name),
      role: cleanSpaces(role),
      details: cleanSpaces(details),
      price: Number(price.replace(/\s/g, '')),
    });
    setIsSaved(true);
  };

  const change = (setValue: (value: string) => void) => (value: string) => {
    setValue(value);
    setIsSaved(false);
  };

  return (
    <Page>
      <Text style={ui.title}>Profil</Text>
      <Text style={ui.body}>
        Bu ma'lumot bosh sahifadagi va «Mutaxassislar» bo'limidagi reklamangizda ko'rinadi.
      </Text>
      <View style={ui.card}>
        <Field
          label="Ism va familiya"
          value={name}
          onChange={change(setName)}
          maxLength={LIMITS.nameMax}
          error={showErrors ? errors.name : null}
        />
        <Field
          label="Mutaxassislik"
          value={role}
          onChange={change(setRole)}
          maxLength={LIMITS.roleMax}
          error={showErrors ? errors.role : null}
        />
        <Field
          label="Qo'shimcha ma'lumot"
          value={details}
          onChange={change(setDetails)}
          maxLength={LIMITS.adTextMax}
          error={showErrors ? errors.details : null}
          multiline
        />
        <Field
          label="Qabul narxi, so'm"
          value={price}
          onChange={change(setPrice)}
          keyboard="number-pad"
          maxLength={12}
          error={showErrors ? errors.price : null}
        />
        <Text style={ui.muted}>Narx yozmoqchi bo'lmasangiz, 0 qoldiring.</Text>
        <Button
          label={isSaved ? 'Saqlandi' : 'Profilni saqlash'}
          disabled={isSaved}
          onPress={save}
        />
      </View>
      <View style={ui.card}>
        <Text style={ui.heading}>Demoni tozalash</Text>
        <Text style={ui.muted}>
          Arizalar, qabullar, jadval, testlar, reklama va profil boshlang'ich holatga qaytadi.
        </Text>
        <ConfirmButton
          label="Boshlang'ich holatga qaytarish"
          confirmLabel="Ha, hammasini tozalash"
          onConfirm={onReset}
        />
      </View>
    </Page>
  );
}
