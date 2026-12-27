import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ARTICLES, type Article } from '../core/articles';
import { BreathingExercise } from './BreathingExercise';
import { BubbleGame } from './BubbleGame';
import type { Achievement, DoneTasks, Moods } from '../core/wellness';
import { Achievements } from './Achievements';
import { DailyTasks } from './DailyTasks';
import { GroundingExercise } from './GroundingExercise';
import { MoodCalendar } from './MoodCalendar';
import { MoodDiary } from './MoodDiary';
import { Button, Chips, Grid, Page, Tag, ui } from '../components/ui';

export type WellnessSection = 'diary' | 'exercises' | 'articles';

const SECTIONS: { id: WellnessSection; label: string }[] = [
  { id: 'diary', label: 'Kundalik' },
  { id: 'exercises', label: 'Mashqlar' },
  { id: 'articles', label: 'Maqolalar' },
];

type Props = {
  initialSection: WellnessSection;
  moods: Moods;
  doneTasks: DoneTasks;
  achievements: Achievement[];
  now: Date;
  onChangeTasks: (day: string, taskIds: string[]) => void;
  onSelectMood: (day: string, value: number) => void;
  onTakeTest: () => void;
};

export function WellnessScreen(props: Props) {
  const { moods, doneTasks, achievements, now, onChangeTasks, onSelectMood, onTakeTest } = props;
  const [section, setSection] = useState(props.initialSection);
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
      <Chips
        items={SECTIONS}
        selected={section}
        onSelect={(id) => setSection(id as WellnessSection)}
      />
      {section === 'diary' && (
        <Grid>
          <View style={styles.column}>
            <MoodDiary moods={moods} now={now} onSelect={onSelectMood} onTakeTest={onTakeTest} />
            <MoodCalendar moods={moods} now={now} />
          </View>
          <View style={styles.column}>
            <DailyTasks done={doneTasks} now={now} onChange={onChangeTasks} />
            <Achievements items={achievements} />
          </View>
        </Grid>
      )}
      {section === 'exercises' && (
        <Grid>
          <BreathingExercise />
          <View style={styles.column}>
            <GroundingExercise />
            <BubbleGame />
          </View>
        </Grid>
      )}
      {section === 'articles' && <ArticleList onOpen={setArticle} />}
    </Page>
  );
}

function ArticleList({ onOpen }: { onOpen: (article: Article) => void }) {
  return (
    <Grid>
      {ARTICLES.map((item) => (
        <Pressable
          key={item.id}
          accessibilityRole="button"
          onPress={() => onOpen(item)}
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
  );
}

const styles = StyleSheet.create({
  column: { gap: 16 },
});
