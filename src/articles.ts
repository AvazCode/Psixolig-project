// DEMO: general wellbeing texts, to be reviewed by a specialist before real use.

export type Article = {
  id: string;
  topic: string;
  title: string;
  summary: string;
  minutes: number;
  sections: { heading: string; text: string }[];
};

export const ARTICLES: Article[] = [
  {
    id: 'sleep',
    topic: 'Uyqu',
    title: 'Yaxshi uyqu uchun oddiy odatlar',
    summary: "Kechqurun nimalarni o'zgartirsa, uxlash osonlashadi.",
    minutes: 2,
    sections: [
      {
        heading: 'Bir xil vaqt',
        text: "Har kuni, dam olish kunlari ham, taxminan bir vaqtda yoting va turing. Tana tartibga o'rganadi va uyqu osonroq keladi.",
      },
      {
        heading: 'Yotishdan oldingi bir soat',
        text: "Telefon va televizorni chetga qo'ying, chiroqni pasaytiring. Kitob o'qish yoki iliq dush tinchlanishga yordam beradi.",
      },
      {
        heading: "Qachon mutaxassisga borish kerak",
        text: "Uyqu muammosi bir necha haftadan beri davom etsa va kundalik ishlaringizga xalaqit bersa, shifokor bilan gaplashing.",
      },
    ],
  },
  {
    id: 'stress',
    topic: 'Stress',
    title: 'Stress paytida birinchi qadamlar',
    summary: "Taranglikni kamaytirish uchun hozir qilish mumkin bo'lgan ishlar.",
    minutes: 2,
    sections: [
      {
        heading: "To'xtab, nafas oling",
        text: "Bir necha daqiqa sekin nafas oling. «Foydali» bo'limidagi nafas mashqi shu uchun tayyorlangan.",
      },
      {
        heading: "Ishni bo'laklang",
        text: "Hamma narsani birdan emas, bitta kichik ishdan boshlang. Bajarilgan har bir ish boshqaruv hissini qaytaradi.",
      },
      {
        heading: "Yolg'iz qolmang",
        text: "Ishongan odamingizga nima bo'layotganini aytib bering. Gapirishning o'zi ko'pincha yengillik beradi.",
      },
    ],
  },
  {
    id: 'child',
    topic: 'Bolalar',
    title: 'Farzandingiz bilan his-tuyg\'ular haqida gaplashish',
    summary: "Bola o'zini erkin his qilishi uchun suhbatni qanday boshlash mumkin.",
    minutes: 3,
    sections: [
      {
        heading: 'Qulay vaqtni tanlang',
        text: "Birga yurish yoki rasm chizish paytida suhbat osonroq boradi. Bola ko'zga tik qarab gapirishga majbur bo'lmaydi.",
      },
      {
        heading: "Ko'proq tinglang",
        text: "«Nega bunday qilding?» o'rniga «Bugun nima qiyin bo'ldi?» deb so'rang. Darhol maslahat berishga shoshilmang.",
      },
      {
        heading: "Nimaga e'tibor berish kerak",
        text: "Bola uzoq vaqt odamlardan qochsa, uyqusi yoki ishtahasi o'zgarsa, bolalar mutaxassisiga murojaat qiling.",
      },
    ],
  },
  {
    id: 'visit',
    topic: 'Shifokor qabuli',
    title: "Psixiatr qabuliga qanday tayyorlanish mumkin",
    summary: "Birinchi qabulda nimalar so'raladi va nimani yozib borish foydali.",
    minutes: 2,
    sections: [
      {
        heading: 'Oldindan yozib oling',
        text: "Sizni nima bezovta qilayotgani, qachon boshlangani va qaysi dorilarni ichayotganingizni yozib boring.",
      },
      {
        heading: 'Ochiq gapiring',
        text: "Shifokor sizni baholamaydi, yordam berish uchun so'raydi. Javob berishga tayyor bo'lmasangiz, shuni ham aytishingiz mumkin.",
      },
      {
        heading: 'Savol bering',
        text: "Tashxis, davolash va keyingi qabul haqida tushunmagan narsangizni so'rang.",
      },
    ],
  },
];

export const FAQ = [
  {
    question: 'Bu test tashxis qo\'yadimi?',
    answer:
      "Yo'q. Test faqat mutaxassisga murojaat qilish kerakmi, shuni tavsiya qiladi. Tashxisni faqat psixiatr qo'yadi.",
  },
  {
    question: "Javoblarimni kim ko'radi?",
    answer:
      "Siz rozilik berib yubormaguningizcha hech kim. Bu demo, shuning uchun ariza haqiqiy shifokorga bormaydi va shu qurilmada saqlanadi.",
  },
  {
    question: 'AI nima qiladi?',
    answer:
      "AI savol tuzadi va umumiy maslahat yozadi. Psixiatr kerakmi, degan tavsiyani AI emas, ball belgilaydi. AI'siz ham test yechish mumkin.",
  },
  {
    question: "Ma'lumotlarimni o'chira olamanmi?",
    answer: "Ha. «Arizalarim» bo'limida barcha ma'lumotlaringizni o'chirish tugmasi bor.",
  },
];
