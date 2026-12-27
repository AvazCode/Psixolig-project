import { useEffect, useEffectEvent } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Tag, ui, useIsWide } from './ui';

type Props = {
  advertiser: string;
  specialty: string;
  text: string;
  phone?: string;
  onView?: () => void;
  onBook?: () => void; // no button in the editor preview
};

export function AdCard({ advertiser, specialty, text, phone = '', onView, onBook }: Props) {
  const isWide = useIsWide();

  // Counts one view each time the card appears on a page.
  const countView = useEffectEvent(() => onView?.());
  useEffect(() => countView(), []);

  return (
    <View style={[ui.card, ui.cardHighlight, isWide && styles.wide]}>
      <View style={[styles.text, isWide && ui.flex]}>
        <View style={ui.row}>
          <Tag label="Reklama" />
        </View>
        <Text style={ui.heading}>{advertiser}</Text>
        <Text style={ui.body}>{specialty}</Text>
        <Text style={ui.muted}>{text}</Text>
        {phone !== '' && <Text style={ui.muted}>{phone}</Text>}
      </View>
      {onBook && <Button label="Qabulga yozilish" onPress={onBook} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wide: { flexDirection: 'row', alignItems: 'center', gap: 32, padding: 28 },
  text: { gap: 6 },
});
