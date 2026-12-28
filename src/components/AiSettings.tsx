import { useEffect, useState } from 'react';
import { Linking, Platform, Text, View } from 'react-native';
import { fetchModels, getAiErrorMessage, hasSharedAi, testConnection } from '../core/ai';
import { deleteConnection, saveConnection, useOwnConnection } from '../core/aiConnection';
import {
  cleanBaseUrl,
  cleanKey,
  detectProvider,
  getProvider,
  getServiceName,
  pickModel,
  PROVIDERS,
  validateBaseUrl,
  validateKey,
  type Connection,
  type ProviderId,
} from '../core/aiProviders';
import { Button, Chips, ConfirmButton, Field, FormError, Option, Page, ui } from './ui';

const MODELS_SHOWN = 12;

const STORAGE_NOTE =
  Platform.OS === 'web'
    ? "Kalit faqat shu brauzerda, shifrlanmasdan saqlanadi. Kompyuter umumiy bo'lsa, ishingiz tugagach uni o'chiring."
    : 'Kalit faqat shu telefonda, shifrlangan holda saqlanadi.';

// Lets every user connect any AI service with a key of their own.
export function AiSettings({ onBack }: { onBack?: () => void }) {
  const saved = useOwnConnection();
  const [isReplacing, setIsReplacing] = useState(false);
  const isFormOpen = saved === null || isReplacing;

  return (
    <Page onBack={onBack}>
      <Text style={ui.title}>AI qo'shish</Text>
      <Text style={ui.body}>
        AI test savollarini siz uchun yangidan tuzadi va shaxsiy maslahat beradi. O'zingizga qulay
        xizmatni tanlab, uning API kalitini ulang. AI'siz ham tayyor savollar bilan test yechish
        mumkin.
      </Text>
      {isFormOpen ? (
        <ConnectForm onSaved={() => setIsReplacing(false)} />
      ) : (
        // A new key means a new card, so that a result of the previous one is not left on it.
        <ConnectedCard key={saved.key + saved.baseUrl} connection={saved} />
      )}
      {saved !== null && (
        <Button
          label={isReplacing ? 'Bekor qilish' : 'Boshqa AI ulash'}
          variant={isReplacing ? 'secondary' : 'outline'}
          onPress={() => setIsReplacing(!isReplacing)}
        />
      )}
      {!isFormOpen && onBack && <Button label="Tayyor" onPress={onBack} />}
      <Text style={ui.muted}>
        {STORAGE_NOTE} Kalitni hech kimga yubormang: uni bilgan odam sizning hisobingizdan
        foydalanadi.
      </Text>
    </Page>
  );
}

function ConnectForm({ onSaved }: { onSaved: () => void }) {
  const [providerId, setProviderId] = useState<ProviderId>(PROVIDERS[0].id);
  const [key, setKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [model, setModel] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const provider = getProvider(providerId);
  const isCustom = providerId === 'custom';
  const keyError = validateKey(key, providerId);
  const urlError = isCustom ? validateBaseUrl(baseUrl) : null;

  const changeKey = (value: string) => {
    setKey(value);
    setError(null);
    // A service of the user's own may use keys that look like someone else's.
    const detected = isCustom ? null : detectProvider(value);
    if (detected) setProviderId(detected);
  };

  const openSite = () => {
    setError(null);
    Linking.openURL(provider.keysUrl).catch(() =>
      setError(`Sayt ochilmadi. Brauzerda o'zingiz oching: ${provider.keysUrl}`),
    );
  };

  const connect = async () => {
    setShowErrors(true);
    setError(null);
    if (keyError || urlError) return;

    const draft: Connection = {
      providerId,
      key: cleanKey(key),
      model: isCustom ? model.trim() : '',
      baseUrl: isCustom ? cleanBaseUrl(baseUrl) : '',
    };
    setIsChecking(true);
    try {
      if (draft.model === '') {
        const picked = pickModel(provider, await fetchModels(draft));
        if (!picked) {
          setError(
            isCustom
              ? "Bu xizmat modellar ro'yxatini bermadi. Model nomini yozing."
              : 'Bu kalit bilan ishlaydigan model topilmadi.',
          );
          return;
        }
        draft.model = picked;
      } else {
        // Not every service can list its models, so a model given by name is asked directly.
        await testConnection(draft);
      }
    } catch (reason) {
      setError(getAiErrorMessage(reason));
      return;
    } finally {
      setIsChecking(false);
    }

    try {
      await saveConnection(draft); // this form is then replaced by the saved connection
      onSaved();
    } catch {
      setError("Kalit to'g'ri, lekin qurilmaga saqlanmadi. Qayta urining.");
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
        <Text style={ui.heading}>1. Xizmatni tanlang</Text>
        <Chips
          items={PROVIDERS.map((item) => ({
            id: item.id,
            label: item.name,
            disabled: isChecking,
          }))}
          selected={providerId}
          onSelect={(id) => {
            setProviderId(id as ProviderId);
            setError(null);
            setShowErrors(false);
          }}
        />
        <Text style={ui.muted}>{provider.note}</Text>
        {provider.keysUrl !== '' && (
          <Button label={`${provider.name}: kalit olish`} variant="outline" onPress={openSite} />
        )}
      </View>
      <View style={ui.card}>
        <Text style={ui.heading}>2. Kalitni qo'ying</Text>
        {isCustom && (
          <>
            <Field
              label="AI manzili"
              value={baseUrl}
              onChange={setBaseUrl}
              placeholder="https://api.example.com/v1"
              keyboard="url"
              error={showErrors ? urlError : null}
              isCode
            />
            <Field
              label="Model nomi (bo'sh qolsa, o'zi tanlanadi)"
              value={model}
              onChange={setModel}
              isCode
            />
          </>
        )}
        <Field
          label={isCustom ? "API kalit (kerak bo'lmasa, bo'sh qoldiring)" : 'API kalit'}
          value={key}
          onChange={changeKey}
          placeholder={provider.keyHint}
          error={showErrors ? keyError : null}
          isCode
          isSecret
        />
        <FormError message={error} />
        <Button
          label={isChecking ? 'Tekshirilmoqda...' : 'Tekshirish va ulash'}
          disabled={isChecking}
          onPress={connect}
        />
      </View>
    </>
  );
}

type TestState = 'idle' | 'running' | 'passed';

function ConnectedCard({ connection }: { connection: Connection }) {
  const [test, setTest] = useState<TestState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [isPicking, setIsPicking] = useState(false);
  const { key, model } = connection;

  const runTest = async () => {
    setTest('running');
    setError(null);
    try {
      await testConnection(connection);
      setTest('passed');
    } catch (reason) {
      setTest('idle');
      setError(getAiErrorMessage(reason));
    }
  };

  const changeModel = async (next: string) => {
    setTest('idle');
    setError(null);
    try {
      await saveConnection({ ...connection, model: next });
      setIsPicking(false);
    } catch {
      setError('Model saqlanmadi. Qayta urining.');
    }
  };

  const remove = () => {
    setError(null);
    deleteConnection().catch(() => setError("Kalit o'chirilmadi. Qayta urining."));
  };

  return (
    <View style={[ui.card, ui.cardHighlight]}>
      <Text accessibilityLiveRegion="polite" style={ui.heading}>
        {getServiceName(connection)} ulangan
      </Text>
      <Text style={ui.body}>Model: {model}</Text>
      <Text style={ui.body}>{key === '' ? 'Kalitsiz' : `Kalit: ••••${key.slice(-4)}`}</Text>
      {test === 'passed' && (
        <Text accessibilityLiveRegion="polite" style={ui.optionTextSelected}>
          AI javob berdi, hammasi ishlayapti.
        </Text>
      )}
      <FormError message={error} />
      <Button
        label={test === 'running' ? 'AI javobi kutilmoqda...' : "Sinab ko'rish"}
        disabled={test === 'running'}
        onPress={runTest}
      />
      <Button
        label={isPicking ? "Ro'yxatni yopish" : 'Modelni almashtirish'}
        variant="outline"
        disabled={test === 'running'}
        onPress={() => setIsPicking(!isPicking)}
      />
      {isPicking && <ModelPicker connection={connection} onPick={changeModel} />}
      <ConfirmButton
        label="Kalitni o'chirish"
        confirmLabel="Ha, kalitni o'chirish"
        onConfirm={remove}
      />
    </View>
  );
}

type ModelPickerProps = { connection: Connection; onPick: (model: string) => void };

function ModelPicker({ connection, onPick }: ModelPickerProps) {
  const [models, setModels] = useState<string[] | null>(null); // null until loaded
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let isCurrent = true;
    fetchModels(connection).then(
      (result) => isCurrent && setModels(result),
      (reason) => isCurrent && setError(getAiErrorMessage(reason)),
    );
    return () => {
      isCurrent = false;
    };
  }, [connection]);

  const query = search.trim();
  const matches = (models ?? []).filter((id) => id.toLowerCase().includes(query.toLowerCase()));
  const isLoading = models === null && error === null;

  return (
    <View style={ui.field}>
      <Field label="Model nomi" value={search} onChange={setSearch} isCode />
      {isLoading && <Text style={ui.muted}>Modellar yuklanmoqda...</Text>}
      <FormError message={error} />
      {matches.slice(0, MODELS_SHOWN).map((id) => (
        <Option key={id} label={id} selected={id === connection.model} onPress={() => onPick(id)} />
      ))}
      {matches.length > MODELS_SHOWN && (
        <Text style={ui.muted}>
          Yana {matches.length - MODELS_SHOWN} ta model bor. Nomini yozib qidiring.
        </Text>
      )}
      {!isLoading && query !== '' && !matches.includes(query) && (
        <Button
          label={`«${query}» modelini ishlatish`}
          variant="outline"
          onPress={() => onPick(query)}
        />
      )}
    </View>
  );
}
