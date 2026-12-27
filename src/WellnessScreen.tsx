import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ARTICLES, type Article } from './articles';
import { BreathingExercise } from './BreathingExercise';
import { MoodDiary, type Moods } from './MoodDiary';
import { Button, Grid, Page, Tag, ui } from './ui';

type Props = {
  moods: Moods;
  onSelectMood: (day: string, value: number) => void;
  onTakeTest: () => void;
};

export function WellnessScreen({ moods, onSelectMood, onTakeTest }: Props) {
  const [article, setArticle] = useState<Article | null>(null);

  if (article) {
    return (
      <Page key={article.id} onBack={() => setArticle(null)}>
        <View style={ui.row}>
          <Tag label={article.topic} />
          <Text style={ui.muted}>{article.minutes} daqiqa</Text>
        </View>
        <Text style={ui.title}>{article.title}</Text>
        {article.sections.map((section) => (
          <View key={section.heading} style={ui.field}>
            <Text style={ui.heading}>{section.heading}</Text>
            <Text style={ui.body}>{section.text}</Text>
          </View>
        ))}
        <Text style={ui.muted}>Bu umumiy ma'lumot, shifokor maslahati o'rnini bosmaydi.</Text>
        <Button label="Testdan o'tish" onPress={onTakeTest} />
      </Page>
    );
  }

  return (
    <Page key="list" wide>
      <Text style={ui.title}>O'zingizga g'amxo'rlik</Text>
      <Grid>
        <MoodDiary moods={moods} onSelect={onSelectMood} onTakeTest={onTakeTest} />
        <BreathingExercise />
      </Grid>
      <Text style={ui.title}>Foydali maqolalar</Text>
      <Grid>
        {ARTICLES.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            onPress={() => setArticle(item)}
            style={({ pressed }) => [ui.card, ui.grow, pressed && ui.pressed]}
          >
            <View style={ui.row}>
              <Tag label={item.topic} />
              <Text style={ui.muted}>{item.minutes} daqiqa</Text>
            </View>
            <Text style={ui.heading}>{item.title}</Text>
            <Text style={[ui.body, ui.grow]}>{item.summary}</Text>
            <Text style={ui.link}>O'qish →</Text>
          </Pressable>
        ))}
      </Grid>
    </Page>
  );
}
