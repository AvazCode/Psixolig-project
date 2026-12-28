import { Children, useEffect, useState, type ReactNode } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type KeyboardTypeOptions,
} from 'react-native';
import { BACK_LEVEL, useBack } from '../core/back';
import { CRISIS_MESSAGE } from '../core/content';

export const COLORS = {
  background: '#F6F8F7',
  card: '#FFFFFF',
  text: '#1D2B24',
  muted: '#5B6B63',
  border: '#DCE5E0',
  primary: '#1F6F4A',
  primaryDark: '#143D2C',
  onDark: '#D3E4DB',
  primaryLight: '#E6F4EC',
  danger: '#C62828',
  dangerLight: '#FDECEC',
  white: '#FFFFFF',
};

// Simple system bar spacing without an extra safe-area library.
export const TOP_INSET = Platform.OS === 'ios' ? 56 : (StatusBar.currentHeight ?? 0) + 12;
export const BOTTOM_INSET = Platform.select({ ios: 28, android: 48, default: 10 });

export const PAGE_WIDTH = 1080;
const WIDE_BREAKPOINT = 860;

export function useIsWide(): boolean {
  return useWindowDimensions().width >= WIDE_BREAKPOINT;
}

type PageProps = {
  children: ReactNode;
  wide?: boolean;
  onBack?: () => void; // one step back; also used by the browser's back button
  onExit?: () => void; // leaves the whole flow
};

export function Page({ children, wide = false, onBack, onExit }: PageProps) {
  useBack(onBack ?? null, BACK_LEVEL.page);
  const opacity = useState(() => new Animated.Value(0.5))[0];

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 180,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [opacity]);

  return (
    <View style={ui.flex}>
      {onBack && (
        <View style={ui.topBar}>
          <View style={ui.topBarInner}>
            <TopBarButton icon="‹" label="Orqaga" onPress={onBack} />
            {onExit && <TopBarButton icon="×" label="Chiqish" onPress={onExit} />}
          </View>
        </View>
      )}
      <Animated.View style={[ui.flex, { opacity }]}>
        <ScrollView
          style={ui.flex}
          contentContainerStyle={[ui.page, wide && ui.pageWide]}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          {children}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

type TopBarButtonProps = { icon: string; label: string; onPress: () => void };

function TopBarButton({ icon, label, onPress }: TopBarButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [ui.topBarButton, pressed && ui.pressed]}
    >
      <Text style={ui.topBarIcon}>{icon}</Text>
      <Text style={ui.link}>{label}</Text>
    </Pressable>
  );
}

// Two columns on wide screens, one on phones.
export function Grid({ children }: { children: ReactNode }) {
  const isWide = useIsWide();
  return (
    <View style={ui.grid}>
      {Children.map(children, (child) => (
        <View style={isWide ? ui.gridHalf : ui.gridFull}>{child}</View>
      ))}
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'outline' | 'secondary' | 'danger';
};

export function Button({ label, onPress, disabled = false, variant = 'primary' }: ButtonProps) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        isPrimary && ui.buttonPrimary,
        variant === 'outline' && ui.buttonOutline,
        variant === 'danger' && ui.buttonDanger,
        disabled && ui.disabled,
        pressed && ui.pressed,
      ]}
    >
      <Text style={[ui.buttonText, (isPrimary || variant === 'danger') && ui.buttonTextPrimary]}>
        {label}
      </Text>
    </Pressable>
  );
}

type OptionProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  role?: 'radio' | 'checkbox';
};

export function Option({ label, selected, onPress, role = 'radio' }: OptionProps) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      aria-checked={selected}
      onPress={onPress}
      style={({ pressed }) => [ui.option, selected && ui.optionSelected, pressed && ui.pressed]}
    >
      {role === 'checkbox' && <Text style={ui.body}>{selected ? '☑' : '☐'}</Text>}
      <Text style={[ui.body, ui.shrink, selected && ui.optionTextSelected]}>{label}</Text>
    </Pressable>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  multiline?: boolean;
  keyboard?: KeyboardTypeOptions;
  placeholder?: string;
  maxLength?: number;
  isCode?: boolean; // a key, address or name that the keyboard must not correct
  isSecret?: boolean; // hides the text
};

export function Field(props: FieldProps) {
  const { label, value, onChange, error = null, multiline = false } = props;
  return (
    <View style={ui.field}>
      <Text style={ui.muted}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        multiline={multiline}
        keyboardType={props.keyboard ?? 'default'}
        placeholder={props.placeholder}
        placeholderTextColor={COLORS.muted}
        maxLength={props.maxLength}
        secureTextEntry={props.isSecret}
        {...(props.isCode && { autoCapitalize: 'none', autoCorrect: false, autoComplete: 'off' })}
        style={[ui.input, multiline && ui.inputMultiline, error !== null && ui.inputInvalid]}
      />
      <FormError message={error} />
    </View>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (message === null) return null;
  return (
    <Text accessibilityRole="alert" style={ui.error}>
      {message}
    </Text>
  );
}

type ChipsProps = {
  items: { id: string; label: string; disabled?: boolean }[];
  selected: string;
  onSelect: (id: string) => void;
};

export function Chips({ items, selected, onSelect }: ChipsProps) {
  return (
    <View style={ui.row}>
      {items.map((item) => {
        const isSelected = item.id === selected;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            aria-selected={isSelected}
            aria-disabled={item.disabled}
            disabled={item.disabled}
            onPress={() => onSelect(item.id)}
            style={[ui.chip, isSelected && ui.optionSelected, item.disabled && ui.disabled]}
          >
            <Text style={[ui.muted, isSelected && ui.optionTextSelected]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type ConfirmButtonProps = { label: string; confirmLabel: string; onConfirm: () => void };

// Asks inline before a destructive action, because system alerts do not work on the web.
export function ConfirmButton({ label, confirmLabel, onConfirm }: ConfirmButtonProps) {
  const [isAsking, setIsAsking] = useState(false);
  if (!isAsking) {
    return <Button label={label} variant="secondary" onPress={() => setIsAsking(true)} />;
  }
  return (
    <View style={ui.field}>
      <Button
        label={confirmLabel}
        variant="danger"
        onPress={() => {
          setIsAsking(false);
          onConfirm();
        }}
      />
      <Button label="Yo'q, qolsin" variant="secondary" onPress={() => setIsAsking(false)} />
    </View>
  );
}

export function Tag({ label, danger = false }: { label: string; danger?: boolean }) {
  return (
    <View style={[ui.tag, danger && ui.tagDanger]}>
      <Text style={[ui.tagText, danger && ui.tagTextDanger]}>{label}</Text>
    </View>
  );
}

export function CrisisBanner() {
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="assertive" style={ui.banner}>
      <Text style={ui.bannerText}>{CRISIS_MESSAGE}</Text>
    </View>
  );
}

export const ui = StyleSheet.create({
  flex: { flex: 1 },
  flexRow: { flexDirection: 'row' },
  shrink: { flexShrink: 1 },
  page: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    gap: 16,
    padding: 20,
    paddingBottom: 56,
  },
  topBar: { borderBottomWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.card },
  topBarInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 12,
  },
  topBarButton: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 10 },
  topBarIcon: { fontSize: 24, lineHeight: 26, color: COLORS.primary },
  link: { fontSize: 15, fontWeight: '600', color: COLORS.primary },
  pageWide: { maxWidth: PAGE_WIDTH },
  grow: { flexGrow: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 16 },
  gridHalf: { width: '49.2%' },
  gridFull: { width: '100%' },
  listItem: { flexDirection: 'row', gap: 12 },
  listNumber: { width: 18, fontSize: 16, lineHeight: 24, fontWeight: '700', color: COLORS.primary },
  eyebrow: { fontSize: 13, fontWeight: '700', letterSpacing: 0.6, color: COLORS.primary },
  error: { fontSize: 15, lineHeight: 22, color: COLORS.danger },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.text },
  heading: { fontSize: 19, lineHeight: 27, fontWeight: '600', color: COLORS.text },
  body: { fontSize: 16, lineHeight: 24, color: COLORS.text },
  muted: { fontSize: 14, lineHeight: 20, color: COLORS.muted },
  card: {
    gap: 12,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  cardHighlight: { borderColor: '#BFDCCB', backgroundColor: COLORS.primaryLight },
  button: { alignItems: 'center', paddingVertical: 15, paddingHorizontal: 20, borderRadius: 12 },
  buttonPrimary: { backgroundColor: COLORS.primary },
  buttonOutline: { borderWidth: 1, borderColor: COLORS.primary, backgroundColor: COLORS.card },
  buttonDanger: { backgroundColor: COLORS.danger },
  buttonText: { fontSize: 16, fontWeight: '600', color: COLORS.primary, textAlign: 'center' },
  buttonTextPrimary: { color: COLORS.white },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
  option: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  optionSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  optionTextSelected: { fontWeight: '600', color: COLORS.primary },
  field: { gap: 6 },
  input: {
    padding: 13,
    fontSize: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    backgroundColor: COLORS.card,
  },
  inputInvalid: { borderColor: COLORS.danger },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  inputMultiline: { minHeight: 84, textAlignVertical: 'top' },
  tag: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.primaryLight,
  },
  tagDanger: { backgroundColor: COLORS.dangerLight },
  tagText: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  tagTextDanger: { color: COLORS.danger },
  banner: { padding: 18, borderRadius: 16, backgroundColor: COLORS.danger },
  bannerText: { fontSize: 17, lineHeight: 25, fontWeight: '700', color: COLORS.white },
  progressTrack: { height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: COLORS.border },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: COLORS.primary },
});
