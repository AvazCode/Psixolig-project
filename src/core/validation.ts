// Every validator returns an error message in Uzbek, or null when the value is acceptable.

export const LIMITS = {
  nameMin: 2,
  nameMax: 40,
  adultAgeMin: 18,
  adultAgeMax: 110,
  childAgeMin: 2,
  childAgeMax: 17,
  messageMin: 10,
  messageMax: 500,
  diagnosisMax: 300,
  titleMax: 40,
  descriptionMax: 100,
  questionsMin: 3,
  questionsMax: 10,
  questionMin: 8,
  questionMax: 150,
  topicMax: 40,
  cityMax: 30,
  roleMax: 80,
  adTextMax: 200,
  feeMax: 100_000_000,
  noteMax: 200,
};

const FORBIDDEN_NAME_CHARACTERS = /[<>{}[\]\\/@#$%^&*=+|~"!?;:()]/;

function countLetters(value: string): number {
  // Works for Latin and Cyrillic without relying on Unicode regex support.
  return [...value].filter((char) => char.toLowerCase() !== char.toUpperCase()).length;
}

export function cleanSpaces(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function validateName(value: string): string | null {
  const name = cleanSpaces(value);
  if (name === '') return 'Ism yoki taxallusni yozing.';
  if (FORBIDDEN_NAME_CHARACTERS.test(name)) return 'Ismda maxsus belgilar ishlatmang.';
  if (countLetters(name) < LIMITS.nameMin) return "Ismda kamida 2 ta harf bo'lsin.";
  if (name.length > LIMITS.nameMax) return `Ism ${LIMITS.nameMax} ta belgidan oshmasin.`;
  return null;
}

export function validateAge(value: string, isAboutChild: boolean): string | null {
  const text = value.trim();
  if (text === '') return 'Yoshni yozing.';
  if (!/^\d{1,3}$/.test(text)) return 'Yoshni faqat butun son bilan yozing, masalan 25.';

  const age = Number(text);
  if (isAboutChild) {
    return age < LIMITS.childAgeMin || age > LIMITS.childAgeMax
      ? `Farzand yoshi ${LIMITS.childAgeMin} dan ${LIMITS.childAgeMax} gacha bo'lsin.`
      : null;
  }
  if (age < LIMITS.adultAgeMin) {
    return "Bu test kattalar uchun. 18 yoshgacha ota-ona «Farzandim uchun» testini to'ldiradi.";
  }
  return age > LIMITS.adultAgeMax ? 'Yoshni tekshiring, son juda katta.' : null;
}

// Returns the nine digits after +998, or null if the number is not a valid Uzbek number.
function getLocalPhoneDigits(value: string): string | null {
  if (!/^[\d\s()+-]+$/.test(value.trim())) return null;
  const digits = value.replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('998') ? digits.slice(3) : digits;
  return /^[2-9]\d{8}$/.test(local) ? local : null;
}

export function validatePhone(value: string, isRequired: boolean): string | null {
  if (value.trim() === '') return isRequired ? 'Telefon raqamini yozing.' : null;
  return getLocalPhoneDigits(value) ? null : "Raqamni to'liq yozing, masalan +998 90 123 45 67.";
}

export function formatPhone(value: string): string {
  const local = getLocalPhoneDigits(value);
  if (!local) return '';
  return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7)}`;
}

export function validateDoctorMessage(value: string): string | null {
  const message = value.trim();
  if (message === '') return 'Bemorga xabar yozing.';
  if (message.length < LIMITS.messageMin) {
    return `Xabar juda qisqa, kamida ${LIMITS.messageMin} ta belgi yozing.`;
  }
  return null;
}

export function validateText(
  value: string,
  label: string,
  min: number,
  max: number,
): string | null {
  const text = cleanSpaces(value);
  if (text === '') return `${label} yozilmagan.`;
  if (countLetters(text) < min) return `${label}: kamida ${min} ta harf yozing.`;
  if (text.length > max) return `${label}: ${max} ta belgidan oshmasin.`;
  return null;
}

export function validateQuestion(value: string, previous: string[]): string | null {
  const text = cleanSpaces(value);
  if (text === '') return 'Savolni yozing yoki olib tashlang.';
  if (countLetters(text) < LIMITS.questionMin) return 'Savol juda qisqa.';
  if (!text.endsWith('?')) return "Savol oxiriga so'roq belgisi (?) qo'ying.";
  const isRepeated = previous.some(
    (item) => cleanSpaces(item).toLowerCase() === text.toLowerCase(),
  );
  return isRepeated ? 'Bu savol takrorlangan.' : null;
}

// Copying often adds spaces or line breaks, which a key never contains.
export function cleanAiKey(value: string): string {
  return value.replace(/\s/g, '');
}

export function validateAiKey(value: string): string | null {
  const key = cleanAiKey(value);
  if (key === '') return "Kalitni maydonga qo'ying.";
  if (!key.startsWith('gsk_')) return 'Groq kaliti «gsk_» bilan boshlanadi. Uni qayta nusxalang.';
  return /^gsk_[A-Za-z0-9]{20,}$/.test(key) ? null : "Kalit to'liq emas. Uni qayta nusxalang.";
}

// Medical adverts must not promise a result.
const FORBIDDEN_CLAIMS = /100\s*(%|foiz)|kafolat|butunlay (davola|tuzat)/i;

export function validateAdText(value: string): string | null {
  const error = validateText(value, 'Reklama matni', 10, LIMITS.adTextMax);
  if (error) return error;
  return FORBIDDEN_CLAIMS.test(value)
    ? "Davolash natijasiga kafolat berib bo'lmaydi, matnni o'zgartiring."
    : null;
}

export function validateFee(value: string): string | null {
  const text = value.replace(/\s/g, '');
  if (text === '') return "To'lovni yozing, bepul bo'lsa 0.";
  if (!/^\d+$/.test(text)) return "To'lovni faqat raqam bilan yozing.";
  return Number(text) > LIMITS.feeMax ? "To'lov juda katta, tekshiring." : null;
}
