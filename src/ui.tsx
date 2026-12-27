import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CRISIS_MESSAGE } from './content';

export const COLORS = {
  background: '#F4F7F5',
  card: '#FFFFFF',
  text: '#1D2B24',
  muted: '#5B6B63',
  border: '#DCE5E0',
  primary: '#237A4B',
  primaryLight: '#E6F4EC',
  danger: '#C62828',
  dangerLight: '#FDECEC',
  white: '#FFFFFF',
};

// Simple system bar spacing without an extra safe-area library.
export const TOP_INSET = Platform.OS === 'ios' ? 56 : (StatusBar.currentHeight ?? 0) + 12;
export const BOTTOM_INSET = Platform.select({ ios: 28, android: 48, default: 10 });

export function Page({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      style={ui.flex}
      contentContainerStyle={ui.page}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {children}
    </ScrollView>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
};

export function Button({ label, onPress, disabled = false, variant = 'primary' }: ButtonProps) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        isPrimary && ui.buttonPrimary,
        disabled && ui.disabled,
        pressed && ui.pressed,
      ]}
    >
      <Text style={[ui.buttonText, isPrimary && ui.buttonTextPrimary]}>{label}</Text>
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
      accessibilityState={{ checked: selected }}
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
  multiline?: boolean;
  numeric?: boolean;
};

export function Field({ label, value, onChange, multiline = false, numeric = false }: FieldProps) {
  return (
    <View style={ui.field}>
      <Text style={ui.muted}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        multiline={multiline}
        keyboardType={numeric ? 'number-pad' : 'default'}
        style={[ui.input, multiline && ui.inputMultiline]}
      />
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
  shrink: { flexShrink: 1 },
  page: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    gap: 16,
    padding: 20,
    paddingBottom: 56,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.text },
  heading: { fontSize: 19, lineHeight: 27, fontWeight: '600', color: COLORS.text },
  body: { fontSize: 16, lineHeight: 24, color: COLORS.text },
  muted: { fontSize: 14, lineHeight: 20, color: COLORS.muted },
  card: {
    gap: 12,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  cardHighlight: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  button: { alignItems: 'center', paddingVertical: 15, paddingHorizontal: 16, borderRadius: 16 },
  buttonPrimary: { backgroundColor: COLORS.primary },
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
