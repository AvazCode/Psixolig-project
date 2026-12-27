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
  return age > LIMITS.adultAgeMax ? "Yoshni tekshiring, son juda katta." : null;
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
