# Ruhiy salomatlik (demo)

Ruhiy salomatlik skriningi va mutaxassis qabuliga yozilish uchun **ko'rgazma** ilova. Expo, React Native va TypeScript'da yozilgan, brauzerda ham, telefonda ham ishlaydi.

> Bu tibbiy mahsulot emas. Savollar va ball chegaralari tasdiqlanmagan, mutaxassislar, reytinglar va narxlar o'ylab topilgan. Tashxisni faqat litsenziyali psixiatr qo'yadi. Xavf tug'ilsa, 103 ga qo'ng'iroq qiling.

![Bosh sahifa](docs/images/bosh-sahifa.png)

| Qabulga yozilish                | Shifokor jadvali                            | Kundalik                              |
| ------------------------------- | ------------------------------------------- | ------------------------------------- |
| ![Qabul](docs/images/qabul.png) | ![Ish jadvali](docs/images/ish-jadvali.png) | ![Kundalik](docs/images/kundalik.png) |

## Tez boshlash

[Node.js](https://nodejs.org) 22.18 yoki undan yangi versiyasi kerak.

```
git clone https://github.com/AvazCode/Psixolig-project.git
cd Psixolig-project
npm install
npm run web
```

Sayt http://localhost:8081 manzilida ochiladi. AI kalitisiz ham ishlaydi.

## Qo'llanmalar

- [Foydalanish va ko'rsatish](docs/FOYDALANISH.md): bemor va psixiatr nimalar qila oladi, demoni qanday ko'rsatish kerak
- [Telefonda ochish](docs/TELEFON.md): Expo Go bilan ishga tushirish va muammolar yechimi
- [Dasturchi uchun](docs/DASTURCHI.md): kod tuzilishi, tekshiruvlar, matn va savollarni o'zgartirish
- [Maxfiy kalitlar](docs/XAVFSIZLIK.md): AI kalitini ulash va uni himoyalash

## Imkoniyatlar

**Bemor**

- 4 ta test, natija izohi va javoblar diagrammasi
- AI tuzgan savollar va maslahat (ixtiyoriy). **AI qo'shish** bo'limida Groq, Gemini, OpenAI, Claude, OpenRouter, DeepSeek, Mistral, Grok yoki boshqa AI kaliti ulanadi
- Mutaxassislarni qidirish, saralash, saqlab qo'yish va bugun bo'shlarini topish
- Ikki haftalik kalendarda bo'sh vaqtni tanlash, qabulni ko'chirish yoki bekor qilish
- Kayfiyat kundaligi, kunlik vazifalar, yutuqlar, nafas mashqi, 5-4-3-2-1 mashqi, o'yin va maqolalar

**Psixiatr**

- Arizalarni ko'rib chiqish. Tashxis bemorga ko'rinmaydi
- Ish kunlari va soatlarini belgilash, alohida vaqt yoki kunni yopish
- Qabullarni tasdiqlash yoki rad etish
- Test bo'limlari va savollar muharriri, reklama, statistika, profil

## Buyruqlar

| Buyruq           | Vazifasi                                                                |
| ---------------- | ----------------------------------------------------------------------- |
| `npm run web`    | Brauzerda ochish                                                        |
| `npm run phone`  | Telefonda, Expo Go bilan ochish                                         |
| `npm run share`  | Havola orqali ulashish uchun kalitsiz saytni yig'ish va ishga tushirish |
| `npm run check`  | Turlar, lint, testlar va maxfiy kalitlarni tekshirish                   |
| `npm run format` | Kodni bir xil ko'rinishga keltirish                                     |

## Cheklovlar

- Server yo'q. Arizalar va qabullar faqat shu qurilmada, shifrlanmagan holda saqlanadi va boshqa qurilmada ko'rinmaydi.
- Psixiatr paneliga kirish ochiq, parol yo'q.
- Haqiqiy mahsulotdan oldin nimalarni almashtirish kerakligi [dasturchi qo'llanmasida](docs/DASTURCHI.md#haqiqiy-mahsulotdan-oldin) yozilgan.
