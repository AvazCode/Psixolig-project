import { useState } from 'react';
import { Linking, Platform, Text, View } from 'react-native';
import { checkAiKey, getAiErrorMessage, hasSharedAi } from '../core/ai';
import { deleteAiKey, saveAiKey, useAiKey } from '../core/aiKey';
import { cleanAiKey, validateAiKey } from '../core/validation';
import { Button, ConfirmButton, Field, FormError, Page, ui } from './ui';

const KEYS_URL = 'https://console.groq.com/keys';

const STEPS = [
  "Pastdagi tugma bilan Groq saytini oching va ro'yxatdan o'ting.",
  '«Create API Key» tugmasini bosing va kalitga istalgan nom bering.',
  "Chiqqan kalitni nusxalang. U faqat bir marta ko'rsatiladi.",
  "Shu sahifaga qayting, kalitni maydonga qo'ying va saqlang.",
];

const STORAGE_NOTE =
  Platform.OS === 'web'
    ? "Kalit faqat shu brauzerda saqlanadi. Kompyuter umumiy bo'lsa, ishingiz tugagach uni o'chiring."
    : 'Kalit faqat shu telefonda, shifrlangan holda saqlanadi.';

// Lets every user connect the AI with a Groq key of their own.
export function AiSettings({ onBack }: { onBack: () => void }) {
  const savedKey = useAiKey();
  return (
    <Page onBack={onBack}>
      <Text style={ui.title}>AI sozlamalari</Text>
      <Text style={ui.body}>
        AI test savollarini tuzadi va shaxsiy maslahat beradi. U Groq xizmatida ishlaydi, buning
        uchun har kim o'z kalitini ulaydi. Kalitsiz ham tayyor savollar bilan test yechish mumkin.
      </Text>
      {savedKey === null ? <ConnectForm /> : <SavedKey savedKey={savedKey} onDone={onBack} />}
      <Text style={ui.muted}>
        {STORAGE_NOTE} Kalitni hech kimga yubormang: uni bilgan odam sizning limitingizni ishlatadi.
      </Text>
    </Page>
  );
}

function ConnectForm() {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const openSite = () => {
    setLinkError(null);
    Linking.openURL(KEYS_URL).catch(() =>
      setLinkError(`Sayt ochilmadi. Brauzerda o'zingiz oching: ${KEYS_URL}`),
    );
  };

  const save = async () => {
    const formatError = validateAiKey(value);
    setError(formatError);
    if (formatError) return;

    const key = cleanAiKey(value);
    setIsChecking(true);
    try {
      await checkAiKey(key);
    } catch (reason) {
      setError(getAiErrorMessage(reason));
      setIsChecking(false);
      return;
    }
    try {
      await saveAiKey(key); // this form is then replaced by the saved key
    } catch {
      setError("Kalit to'g'ri, lekin qurilmaga saqlanmadi. Qayta urining.");
      setIsChecking(false);
    }
  };

  return (
    <>
      {hasSharedAi && (
        <Text style={ui.muted}>
          Hozir AI umumiy kalit bilan ishlayapti. O'zingiznikini ulasangiz, faqat u ishlatiladi.
        </Text>
      )}
      <View style={ui.card}>
        <Text style={ui.heading}>Kalitni qanday olaman?</Text>
        {STEPS.map((step, index) => (
          <View key={step} style={ui.listItem}>
            <Text style={ui.listNumber}>{index + 1}</Text>
            <Text style={[ui.body, ui.flex]}>{step}</Text>
          </View>
        ))}
        <Button label="Groq saytini ochish" variant="outline" onPress={openSite} />
        <FormError message={linkError} />
      </View>
      <View style={ui.card}>
        <Field
          label="Groq kaliti"
          value={value}
          onChange={(next) => {
            setValue(next);
            setError(null);
          }}
          placeholder="gsk_..."
          error={error}
          secret
        />
        <Button
          label={isChecking ? 'Kalit tekshirilmoqda...' : 'Tekshirish va saqlash'}
          disabled={isChecking}
          onPress={save}
        />
      </View>
    </>
  );
}

function SavedKey({ savedKey, onDone }: { savedKey: string; onDone: () => void }) {
  const [error, setError] = useState<string | null>(null);

  const remove = () => {
    setError(null);
    deleteAiKey().catch(() => setError("Kalit o'chirilmadi. Qayta urining."));
  };

  return (
    <View style={[ui.card, ui.cardHighlight]}>
      <Text accessibilityLiveRegion="polite" style={ui.heading}>
        AI ulangan
      </Text>
      <Text style={ui.body}>Sizning kalitingiz: gsk_••••{savedKey.slice(-4)}</Text>
      <Button label="Tayyor" onPress={onDone} />
      <ConfirmButton
        label="Kalitni o'chirish"
        confirmLabel="Ha, kalitni o'chirish"
        onConfirm={remove}
      />
      <FormError message={error} />
    </View>
  );
}
