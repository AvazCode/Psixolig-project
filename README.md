# Psixolig-project

Ruhiy salomatlik skriningi: **demo** ilova (Expo, React Native, TypeScript). Veb-saytda ham, telefonda ham ishlaydi.

> Bu tibbiy mahsulot emas. Savollar va ball chegaralari tasdiqlanmagan, mutaxassislar va reytinglar o'ylab topilgan. Tashxisni faqat litsenziyali psixiatr qo'yadi.

## Imkoniyatlar

- 4 ta test: kayfiyat, xavotir, stress, farzandim uchun
- AI savol tuzadi va maslahat beradi (ixtiyoriy). AI'siz tayyor savollar ishlaydi
- Javoblarni psixiatr paneliga yuborish, tashxis bemorga ko'rinmaydi
- Mutaxassislar, reyting va qabulga yozilish
- Kayfiyat kundaligi, kunlik vazifalar, mashqlar, kichik o'yin, maqolalar va savol-javob
- Psixiatr paneli: statistika, arizalar, qabullar, test bo'limlari va savollar muharriri, reklama, profil
- Barcha formalarda kiritish tekshiruvi va xato xabarlari

Arizalar va qabullar faqat shu qurilmada saqlanadi, haqiqiy shifokorga bormaydi.

## Ishga tushirish

```
npm install
npm run web
```

Telefonda: `npx expo start`, keyin QR kodni Expo Go bilan skanerlang.

## AI'ni yoqish

`.env.example` faylidan nusxa olib, `.env.local` deb nomlang va Groq kalitini yozing, so'ng serverni qayta ishga tushiring. Kalit bo'lmasa, ilova AI'siz ishlaydi.

`EXPO_PUBLIC_` bilan boshlanadigan kalit tayyor sayt kodida ko'rinadi. Shuning uchun kalitli versiyani internetga joylamang: haqiqiy ilovada AI o'z serveringiz orqali chaqirilishi kerak.

## Vaqtincha havola bilan ulashish

Kompyuteringizdagi saytni boshqa odamga ko'rsatish uchun ikkita terminal oching:

```
npm run share
cloudflared tunnel --url http://localhost:3000
```

Ikkinchi terminalda chiqqan `https://....trycloudflare.com` havolasini yuboring. Kalit sayt kodiga tushmaydi, AI so'rovlari kompyuteringiz orqali o'tadi. Havola terminallar ochiq turgandagina ishlaydi va har safar yangi bo'ladi.

## Tuzilishi

| Fayl | Vazifasi |
|---|---|
| `App.tsx` | Ekranlar va umumiy holat |
| `src/content.ts` | Savollar, chegaralar, mutaxassislar, reklama |
| `src/logic.ts` | Ball va tavsiya |
| `src/validation.ts` | Kiritilgan ma'lumotlarni tekshirish |
| `src/storage.ts` | Qurilmada saqlash |
| `src/booking.ts` | Qabul kunlari va vaqtlari |
| `src/ai.ts` | Groq AI so'rovlari |
| `src/TestFlow.tsx`, `src/SendForm.tsx`, `src/AiCard.tsx` | Test, natija va yuborish |
| `src/PatientScreens.tsx`, `src/BookingScreen.tsx`, `src/MyRequestsScreen.tsx` | Bemor ekranlari |
| `src/DoctorPanel.tsx`, `src/doctor/` | Psixiatr paneli va uning bo'limlari |
| `src/WellnessScreen.tsx`, `src/MoodDiary.tsx`, `src/DailyTasks.tsx`, `src/BreathingExercise.tsx`, `src/GroundingExercise.tsx`, `src/BubbleGame.tsx` | «Foydali» bo'limi |
| `src/articles.ts` | Maqolalar va savol-javob matnlari |
| `src/back.ts` | Brauzer va Android «orqaga» tugmasi |
| `src/ads.ts`, `src/AdCard.tsx` | Reklama |
| `scripts/share.mjs` | Ulashish uchun lokal server |
| `src/ErrorBoundary.tsx` | Kutilmagan xato ekrani |

## Haqiqiy mahsulotdan oldin almashtirish kerak

- Savollar va chegaralar: tasdiqlangan testlarga
- Tez yordam raqami (103) va inqiroz matni: tekshirilsin
- `FEATURED_DOCTOR` va `SPECIALISTS`: haqiqiy ma'lumotlarga
- Qurilmadagi saqlash: himoyalangan serverga va shifokor uchun kirish tizimiga
