// DEMO: questions and thresholds are placeholders, not validated.
// All replaceable content (questions, thresholds, specialists, ads) lives here.

export const APP_TITLE = 'Ruhiy salomatlik';

export const DISCLAIMER =
  "Bu demo. Bu test diagnoz emas. Tashxis faqat litsenziyali psixiatr tomonidan qo'yiladi.";

// 103: to'g'ri ekanini tekshiring
export const CRISIS_MESSAGE =
  "Agar xavf tug'ilsa, darhol tez yordam (103) yoki yaqin insonlaringizga murojaat qiling.";

export const HOW_IT_WORKS = [
  'Mavzuni tanlaysiz va qisqa savollarga javob berasiz',
  "Tavsiya va uning sababini ko'rasiz",
  'Rozilik bersangiz, javoblar psixiatrga boradi',
  "Psixiatr javobini shu yerda o'qiysiz",
];

export const ANSWER_OPTIONS = [
  { label: "Yo'q", score: 0 },
  { label: "Ba'zan", score: 1 },
  { label: "Ko'p hollarda", score: 2 },
  { label: 'Deyarli har kuni', score: 3 },
];

// An answer with at least this score is listed as a reason for the recommendation.
export const NOTABLE_ANSWER_SCORE = 2;

// `topic` is the short name used when explaining the recommendation.
export type Question = { text: string; topic: string };

export type Test = {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  // Asked last and never added to the score.
  crisisQuestion: string;
  isAboutChild?: boolean;
  isAiGenerated?: boolean;
  isHidden?: boolean; // hidden from patients by the psychiatrist
};

export const ADULT_CRISIS_QUESTION = "Sizda o'z joningizga qasd qilish fikrlari bormi?";
export const CHILD_CRISIS_QUESTION =
  "Farzandingiz o'ziga zarar yetkazish yoki yashashni istamaslik haqida gapirganmi?";

export const TESTS: Test[] = [
  {
    id: 'mood',
    title: 'Kayfiyat',
    description: 'Tushkunlik, qiziqish va kundalik faollik haqida',
    questions: [
      { text: "So'nggi 2 haftada kayfiyatingiz tushkunmi?", topic: 'tushkun kayfiyat' },
      { text: "Uyqu bilan bog'liq muammo bormi?", topic: 'uyqu muammosi' },
      { text: 'Qiziqishingiz kamaydimi?', topic: 'qiziqishning kamayishi' },
      { text: 'Tashvish sezasizmi?', topic: 'tashvish' },
      { text: 'Kundalik ishlarni bajarish qiyinmi?', topic: 'kundalik ishlardagi qiyinchilik' },
    ],
    crisisQuestion: ADULT_CRISIS_QUESTION,
  },
  {
    id: 'anxiety',
    title: 'Xavotir',
    description: "Bezovtalik, qo'rquv va taranglik haqida",
    questions: [
      { text: "O'zingizni asabiy yoki taranglashgan his qilasizmi?", topic: 'asabiy taranglik' },
      { text: "Xavotirni to'xtatish qiyinmi?", topic: "to'xtamaydigan xavotir" },
      { text: 'Yurak tez urishi yoki havo yetishmasligini sezasizmi?', topic: 'tanadagi bezovtalik belgilari' },
      { text: "Yomon narsa yuz beradigandek qo'rquv bo'ladimi?", topic: "qo'rquv hissi" },
      { text: 'Xavotir tufayli odamlar yoki joylardan qochasizmi?', topic: 'odamlar yoki joylardan qochish' },
    ],
    crisisQuestion: ADULT_CRISIS_QUESTION,
  },
  {
    id: 'stress',
    title: 'Stress va charchoq',
    description: 'Ish, dam olish va quvvat haqida',
    questions: [
      { text: 'Dam olgandan keyin ham charchoq sezasizmi?', topic: 'doimiy charchoq' },
      { text: 'Diqqatni jamlash qiyinmi?', topic: 'diqqatning susayishi' },
      { text: 'Arzimagan narsadan jahlingiz chiqadimi?', topic: "ta'sirchanlik" },
      { text: "Ish yoki o'qish sizni ezib qo'ygandek tuyuladimi?", topic: 'haddan tashqari yuklama' },
      { text: 'Dam olishga yoki yaqinlaringizga vaqt yetmaydimi?', topic: 'dam olishning yetishmasligi' },
    ],
    crisisQuestion: ADULT_CRISIS_QUESTION,
  },
  {
    id: 'child',
    title: 'Farzandim uchun',
    isAboutChild: true,
    description: 'Ota-ona bolasi haqida javob beradi',
    questions: [
      { text: "Farzandingiz odatdagidan ko'proq xafa yoki injiqmi?", topic: "bolaning kayfiyati o'zgarishi" },
      { text: 'Farzandingizning uyqusi buzilganmi?', topic: 'bolaning uyqu muammosi' },
      { text: 'Tengdoshlari bilan muloqotdan qochadimi?', topic: 'tengdoshlardan uzoqlashish' },
      { text: "O'qish yoki o'yinga diqqatini jamlashi qiyinmi?", topic: 'bolada diqqatning susayishi' },
      { text: "Kuchli qo'rquv yoki jahl holatlari bo'ladimi?", topic: "kuchli qo'rquv yoki jahl" },
    ],
    crisisQuestion: CHILD_CRISIS_QUESTION,
  },
];

// Scores are for this many questions; tests of another length are scaled to it.
export const LEVEL_QUESTION_COUNT = 5;

// Ordered from lowest to highest; the last level whose minScore is reached applies.
export const RECOMMENDATION_LEVELS = [
  {
    minScore: 0,
    title: "Hozircha psixiatrga murojaat qilish zarurati ko'rinmadi",
    text: "Holatingizni kuzatib boring. Yangi belgilar paydo bo'lsa yoki o'zingizni yomon his qilsangiz, mutaxassisga murojaat qiling.",
  },
  {
    minScore: 5,
    title: 'Mutaxassis bilan maslahatlashish tavsiya etiladi',
    text: "Psixoterapiya foydali bo'lishi mumkin. Buni mutaxassis suhbatdan keyin aniqlaydi.",
  },
  {
    minScore: 10,
    title: 'Iltimos, psixiatrga murojaat qiling',
    text: 'Litsenziyali psixiatr yoki psixoterapevt bilan suhbat tavsiya etiladi.',
  },
];

// What the psychiatrist can recommend to the patient (never the diagnosis itself).
export const DOCTOR_DECISIONS = [
  'Kuzatib borish yetarli',
  'Psixoterapiya tavsiya etiladi',
  'Psixiatr qabuli kerak',
];

export type Profile = { id: string; name: string; role: string; details: string };

// The app owner's own advert. Editable in the psychiatrist panel, under "Profil".
export const FEATURED_DOCTOR: Profile = {
  id: 'featured',
  name: 'Dr. Ism Familiya',
  role: 'Psixiatr, psixoterapevt, bolalar psixiatri',
  details: 'Magistr, pediatr. Kattalar va bolalar qabuli.',
};

// Fictional specialists and ratings, for the demo only.
export const SPECIALISTS = [
  { id: 's1', name: 'Demo mutaxassis A', role: 'Psixoterapevt', city: 'Toshkent', rating: 4.9, reviews: 128, isAd: true },
  { id: 's2', name: 'Demo mutaxassis B', role: 'Psixiatr', city: 'Samarqand', rating: 4.8, reviews: 94, isAd: false },
  { id: 's3', name: 'Demo mutaxassis C', role: 'Bolalar psixiatri', city: 'Toshkent', rating: 4.7, reviews: 76, isAd: false },
  { id: 's4', name: 'Demo mutaxassis D', role: 'Psixoterapevt', city: "Farg'ona", rating: 4.5, reviews: 41, isAd: false },
];

export const ALL_SPECIALISTS = 'Barchasi';
export const SPECIALIST_FILTERS = [ALL_SPECIALISTS, 'Psixiatr', 'Psixoterapevt', 'Bolalar psixiatri'];
