# Dasturchi uchun

## Tuzilishi

| Joy               | Vazifasi                                                               |
| ----------------- | ---------------------------------------------------------------------- |
| `App.tsx`         | Sarlavha, menyu va rol almashtirish                                    |
| `src/core/`       | Ekransiz mantiq: ma'lumot, hisob-kitob, saqlash, AI                    |
| `src/components/` | Umumiy ko'rinish: tugmalar, maydonlar, kalendar, sarlavha              |
| `src/patient/`    | Bemor ekranlari. Qaysi sahifa ochilishini `PatientArea.tsx` hal qiladi |
| `src/wellness/`   | "Foydali" bo'limi                                                      |
| `src/doctor/`     | Psixiatr paneli                                                        |
| `scripts/`        | Ulashish, telefon va kalit tekshiruvi                                  |
| `tests/`          | Jadval va AI ulanishi testlari                                         |

`src/core/` ichidagi asosiy fayllar:

| Fayl              | Vazifasi                                                         |
| ----------------- | ---------------------------------------------------------------- |
| `useAppData.ts`   | Barcha ma'lumot va uni o'zgartiradigan amallar                   |
| `storage.ts`      | Qurilmaga yozish va o'qish. Buzilgan yozuvlar tashlab yuboriladi |
| `schedule.ts`     | Ish vaqti va bo'sh vaqtlar                                       |
| `booking.ts`      | Qabullar                                                         |
| `logic.ts`        | Ball va tavsiya                                                  |
| `validation.ts`   | Kiritilgan ma'lumotni tekshirish                                 |
| `ai.ts`           | AI so'rovlari: savollar va maslahat                              |
| `aiProviders.ts`  | AI xizmatlari ro'yxati va har birining so'rov formati            |
| `aiConnection.ts` | Foydalanuvchi ulagan AI va kalitni saqlash                       |
| `back.ts`         | Brauzer va Android "orqaga" tugmasi                              |

## Nimani qayerda o'zgartirish kerak

| Nima                                         | Qayerda                                |
| -------------------------------------------- | -------------------------------------- |
| Savollar, ball chegaralari, inqiroz matni    | `src/core/content.ts`                  |
| Mutaxassislar, narxlar, ularning jadvali     | `src/core/specialists.ts`              |
| Maqolalar va savol-javob                     | `src/core/articles.ts`                 |
| Boshlang'ich ish vaqti, necha kun ko'rinishi | `src/core/schedule.ts`                 |
| Vazifalar va yutuqlar                        | `src/core/wellness.ts`                 |
| AI xizmatlari va ularning standart modellari | `src/core/aiProviders.ts`, `PROVIDERS` |
| Ranglar                                      | `src/components/ui.tsx`, `COLORS`      |

Saqlanadigan ma'lumotga yangi maydon qo'shsangiz, `storage.ts`da eski yozuvlar uchun boshlang'ich qiymat bering.

## Tekshiruv

```
npm run check
```

Turlar, ESLint, testlar va maxfiy kalitlarni tekshiradi. Alohida: `npm run typecheck`, `npm run lint`, `npm test`, `npm run secrets`.

## O'zgartirmaslik kerak bo'lgan qoidalar

- Tavsiya darajasini belgilangan ball chegaralari aniqlaydi, AI emas.
- Inqiroz savoli har doim oxirida turadi, ballga qo'shilmaydi va AI'ga yuborilmaydi. "Ha" javobida qizil ogohlantirish chiqadi, AI matni ko'rsatilmaydi.
- Tashxis bemor ekranlarida hech qachon ko'rsatilmaydi.
- Test, natija va yuborish sahifalarida reklama bo'lmaydi.

## Haqiqiy mahsulotdan oldin

- Savollar va chegaralarni tasdiqlangan testlarga almashtirish
- 103 raqami, inqiroz matni va maqolalarni mutaxassisga tekshirtirish
- O'ylab topilgan mutaxassis, reyting va narxlarni olib tashlash
- Himoyalangan server, shifokor uchun kirish tizimi va shifrlangan saqlash
- AI'ni faqat o'z serveringiz orqali chaqirish
- Sog'liq ma'lumotlari bo'yicha qonun talablarini yurist bilan ko'rib chiqish
