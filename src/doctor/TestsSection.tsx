import { useState } from 'react';
import { Text, View } from 'react-native';
import type { Test } from '../core/content';
import { Button, ConfirmButton, Grid, Page, Tag, ui } from '../components/ui';
import { TestEditor } from './TestEditor';

type Props = {
  tests: Test[];
  onSave: (test: Test) => void;
  onDelete: (testId: string) => void;
};

export function TestsSection({ tests, onSave, onDelete }: Props) {
  const [editing, setEditing] = useState<Test | 'new' | null>(null);

  if (editing) {
    return (
      <TestEditor
        test={editing === 'new' ? null : editing}
        otherTitles={tests.filter((item) => item !== editing).map((item) => item.title)}
        onBack={() => setEditing(null)}
        onSave={(test) => {
          onSave(test);
          setEditing(null);
        }}
      />
    );
  }

  return (
    <Page wide>
      <Text style={ui.title}>Test bo'limlari</Text>
      <Text style={ui.body}>
        Yangi bo'lim qo'shing yoki savollarni o'zgartiring. O'zgarish bemorlar sahifasida darhol
        ko'rinadi.
      </Text>
      <Button label="+ Yangi bo'lim qo'shish" onPress={() => setEditing('new')} />
      {tests.length === 0 && <Text style={ui.body}>Hali bo'lim yo'q.</Text>}
      <Grid>
        {tests.map((test) => (
          <View key={test.id} style={[ui.card, ui.grow]}>
            <View style={ui.row}>
              <Tag label={test.isHidden ? 'Yashirilgan' : "Bemorlarga ko'rinadi"} />
              <Tag label={`${test.questions.length} ta savol`} />
            </View>
            <Text style={ui.heading}>{test.title}</Text>
            <Text style={[ui.muted, ui.grow]}>{test.description}</Text>
            <View style={ui.row}>
              <Button label="Tahrirlash" variant="outline" onPress={() => setEditing(test)} />
              <Button
                label={test.isHidden ? "Bemorlarga ko'rsatish" : 'Yashirish'}
                variant="secondary"
                onPress={() => onSave({ ...test, isHidden: !test.isHidden })}
              />
              <ConfirmButton
                label="O'chirish"
                confirmLabel="Ha, bo'limni o'chirish"
                onConfirm={() => onDelete(test.id)}
              />
            </View>
          </View>
        ))}
      </Grid>
    </Page>
  );
}
