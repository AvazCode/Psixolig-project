import {
  ANSWER_OPTIONS,
  LEVEL_QUESTION_COUNT,
  NOTABLE_ANSWER_SCORE,
  RECOMMENDATION_LEVELS,
  TESTS,
  type Test,
} from './content';

export type Review = { diagnosis: string; decision: string; message: string };

export type PatientCase = {
  id: number;
  name: string;
  age: string;
  phone: string; // empty when not given
  test: Test; // kept in full, because AI-generated questions differ every time
  answers: number[]; // selected option index per question
  hasCrisis: boolean;
  isMine: boolean; // sent from this device, as opposed to a seeded example
  review?: Review;
};

// Fictional cases so the psychiatrist panel is not empty at the start.
export const EXAMPLE_CASES: PatientCase[] = [
  {
    id: 1,
    name: 'Demo bemor 1',
    age: '34',
    phone: '',
    test: getTest('anxiety'),
    answers: [2, 2, 1, 1, 1],
    hasCrisis: false,
    isMine: false,
  },
  {
    id: 2,
    name: 'Demo bemor 2',
    age: '27',
    phone: '',
    test: getTest('mood'),
    answers: [3, 2, 3, 2, 2],
    hasCrisis: true,
    isMine: false,
  },
  {
    id: 3,
    name: 'Demo bemor 3',
    age: '41',
    phone: '',
    test: getTest('stress'),
    answers: [2, 1, 1, 2, 1],
    hasCrisis: false,
    isMine: false,
  },
  {
    id: 4,
    name: 'Demo bemor 4',
    age: '9',
    phone: '',
    test: getTest('child'),
    answers: [1, 1, 0, 1, 0],
    hasCrisis: false,
    isMine: false,
  },
  {
    id: 5,
    name: 'Demo bemor 5',
    age: '23',
    phone: '',
    test: getTest('mood'),
    answers: [1, 2, 1, 1, 1],
    hasCrisis: false,
    isMine: false,
    review: {
      diagnosis: '',
      decision: 'Psixoterapiya tavsiya etiladi',
      message: "Uyqu tartibini yozib boring, suhbatda ko'rib chiqamiz.",
    },
  },
];

function getTest(testId: string): Test {
  return TESTS.find((test) => test.id === testId) ?? TESTS[0];
}

// Uses the highest existing id, so ids stay unique after records are deleted.
export function getNextId(items: { id: number }[]): number {
  return Math.max(0, ...items.map((item) => item.id)) + 1;
}

export function getScore(answers: number[]): number {
  return answers.reduce((sum, option) => sum + ANSWER_OPTIONS[option].score, 0);
}

// Tests made by the psychiatrist can have any length, so the score is scaled first.
function getScaledScore(answers: number[]): number {
  return (getScore(answers) * LEVEL_QUESTION_COUNT) / answers.length;
}

export function getRecommendation(answers: number[], hasCrisis: boolean) {
  // A "Ha" on the crisis question must never be paired with "no action needed".
  if (hasCrisis) return RECOMMENDATION_LEVELS[RECOMMENDATION_LEVELS.length - 1];

  const score = getScaledScore(answers);
  return RECOMMENDATION_LEVELS.reduce(
    (current, level) => (score >= level.minScore ? level : current),
    RECOMMENDATION_LEVELS[0],
  );
}

// Rule-based explanation: shown before the AI is asked, if it fails, and always in a crisis.
export function explain(test: Test, answers: number[], hasCrisis: boolean): string {
  const topics = test.questions
    .filter((_, index) => ANSWER_OPTIONS[answers[index]].score >= NOTABLE_ANSWER_SCORE)
    .map((question) => question.topic);

  const reasons: string[] = [];
  if (hasCrisis) reasons.push('Xavfsizlik savoliga «Ha» deb javob berdingiz, bu eng muhim sabab.');
  if (topics.length > 0) reasons.push(`Siz ko'proq qayd etgan belgilar: ${topics.join(', ')}.`);
  if (reasons.length > 0) return reasons.join(' ');

  return getScaledScore(answers) >= RECOMMENDATION_LEVELS[1].minScore
    ? "Alohida kuchli belgi yo'q, lekin bir nechta yengil belgi birga qayd etilgan."
    : 'Javoblaringizda tez-tez takrorlanadigan belgilar qayd etilmadi.';
}

// Unreviewed crisis cases first, then other new cases, then reviewed ones.
export function sortCases(cases: PatientCase[]): PatientCase[] {
  const priority = (item: PatientCase) => (item.review ? 2 : item.hasCrisis ? 0 : 1);
  return [...cases].sort((a, b) => priority(a) - priority(b) || b.id - a.id);
}
