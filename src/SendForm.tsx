import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, CrisisBanner, Field, FormError, Option, Page, ui } from './ui';
import {
  cleanSpaces,
  formatPhone,
  LIMITS,
  validateAge,
  validateName,
  validatePhone,
} from './validation';

export type Contact = { name: string; age: string; phone: string };

type Props = {
  isAboutChild: boolean;
  hasCrisis: boolean;
  onBack: () => void;
  onSubmit: (contact: Contact) => void;
};

export function SendForm({ isAboutChild, hasCrisis, onBack, onSubmit }: Props) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [hasConsent, setHasConsent] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const errors = {
    name: validateName(name),
    age: validateAge(age, isAboutChild),
    phone: validatePhone(phone, false),
    consent: hasConsent ? null : 'Yuborish uchun rozilik bering.',
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const submit = () => {
    setShowErrors(true);
    if (hasErrors) return;
    onSubmit({ name: cleanSpaces(name), age: String(Number(age)), phone: formatPhone(phone) });
  };

  return (
    <Page>
      <Text style={ui.title}>Psixiatrga yuborish</Text>
      {hasCrisis && <CrisisBanner />}
      <View style={ui.card}>
        <Field
          label={isAboutChild ? 'Farzandingiz ismi yoki taxallusi' : 'Ism yoki taxallus'}
          value={name}
          onChange={setName}
          maxLength={LIMITS.nameMax}
          error={showErrors ? errors.name : null}
        />
        <Field
          label={isAboutChild ? 'Farzandingiz yoshi' : 'Yosh'}
          value={age}
          onChange={setAge}
          keyboard="number-pad"
          maxLength={3}
          error={showErrors ? errors.age : null}
        />
        <Field
          label="Telefon (ixtiyoriy)"
          value={phone}
          onChange={setPhone}
          keyboard="phone-pad"
          placeholder="+998 90 123 45 67"
          maxLength={20}
          error={showErrors ? errors.phone : null}
        />
        <Option
          role="checkbox"
          label="Javoblarimni psixiatr ko'rishiga roziman"
          selected={hasConsent}
          onPress={() => setHasConsent(!hasConsent)}
        />
        {showErrors && <FormError message={errors.consent} />}
        <Text style={ui.muted}>
          Demo: ariza haqiqiy shifokorga bormaydi. U shu qurilmada saqlanadi, «Arizalarim»
          bo'limida o'chirishingiz mumkin.
        </Text>
      </View>
      <Button label="Yuborish" onPress={submit} />
      <Button label="Orqaga" variant="secondary" onPress={onBack} />
    </Page>
  );
}
