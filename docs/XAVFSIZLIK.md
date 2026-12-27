# Maxfiy kalitlar

## Har kim o'z kalitini ulaydi (tavsiya etiladi)

Bosh sahifadagi **AI yordamchi** kartasini oching va ko'rsatilgan qadamlar bo'yicha Groq kalitini saqlang. `.env` fayl kerak emas.

- Kalit saqlashdan oldin Groq'da tekshiriladi.
- Telefonda u shifrlangan holda (SecureStore), brauzerda shu brauzer xotirasida shifrlanmasdan saqlanadi. Umumiy kompyuterda ishdan keyin **Kalitni o'chirish**ni bosing.
- Bu kalit bilan so'rovlar to'g'ridan-to'g'ri Groq'ga ketadi va `.env.local`dagi kalitdan ustun turadi.

Ilovani boshqalarga bersangiz va ular sizning kalitingizni ishlatishini istamasangiz, `.env.local` yaratmang.

## Hamma uchun bitta kalit (ixtiyoriy)

1. [Groq Console](https://console.groq.com/keys)da kalit oling.
2. `.env.example` faylidan nusxa olib, `.env.local` deb nomlang.
3. Kalitni yozing: `EXPO_PUBLIC_GROQ_API_KEY=...`
4. Serverni qayta ishga tushiring.

O'z kalitini ulamagan har bir odam shu kalitni ishlatadi. Hech qanday kalit bo'lmasa, ilova tayyor savollar bilan ishlaydi.

## Kalit Git'ga tushmasligi uchun

- `.gitignore` barcha `.env` fayllarni o'tkazib yuboradi, faqat bo'sh `.env.example` saqlanadi.
- `npm install` har bir commit oldidan ishlaydigan tekshiruvni yoqadi. U tayyorlangan fayllardan kalitga o'xshash matnni va `.env.local`dagi qiymatlarni qidiradi, topsa commit'ni to'xtatadi.
- `npm run secrets` barcha fayllarni va butun Git tarixini tekshiradi.

Tekshiruv `--no-verify` bilan chetlab o'tiladi, shuning uchun bu parametrni ishlatmang.

## Qaysi buyruqda `.env.local` kaliti qayerda bo'ladi

`EXPO_PUBLIC_` bilan boshlangan qiymat ilova kodiga qo'shiladi va uni ochgan odam ko'ra oladi.

| Buyruq                         | Kalit                                                                                                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `npm run web`, `npm run phone` | Ilova kodida. Faqat o'zingiz va ishonchli Wi-Fi uchun, 8081 portni internetga ochmang                                           |
| `npm run share`                | Faqat kompyuteringizda. Sayt kodida yo'q, AI so'rovlari kompyuter orqali o'tadi va har ishga tushirishda 60 ta bilan cheklangan |
| `npx expo export`, `eas build` | Ilova kodiga tushadi. Avval `.env.local`ni olib turing                                                                          |

## Kalit oshkor bo'lsa

Uni Groq Console'da darhol o'chirib, yangisini oling. Kalitni fayldan yoki Git tarixidan o'chirishning o'zi yetarli emas.
