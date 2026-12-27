# Telefonda ochish (Expo Go)

## 1. Expo Go'ni o'rnatish

Telefonning o'zida o'rnatiladi:

- Android: [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
- iPhone: [App Store](https://apps.apple.com/app/expo-go/id982107779)

Loyiha **Expo SDK 58**da. Expo Go versiyasi ham 58 bilan boshlanishi kerak.

## 2. Ishga tushirish

Telefon va kompyuter **bitta Wi-Fi**da bo'lsin. Kompyuterda:

```
npm run phone
```

Terminalda QR kod chiqadi:

- Android: Expo Go'ni ochib, **Scan QR code**ni bosing
- iPhone: oddiy Kamera bilan skanerlang

Birinchi ochilish bir daqiqacha vaqt olishi mumkin.

## Muammolar

**Telefon ulanmayapti.** Terminaldagi manzil Wi-Fi manzilingiz ekanini tekshiring (`ipconfig` buyrug'i, "Wi-Fi" bo'limi). Boshqa bo'lsa, qo'lda bering:

```
npm run phone -- 192.168.1.5
```

`npm run phone` aynan shu uchun kerak: kompyuterda Radmin VPN kabi dastur bo'lsa, oddiy `npx expo start` telefon yeta olmaydigan manzilni ko'rsatishi mumkin.

**Windows ruxsat so'radi.** Node.js uchun tarmoqqa ruxsat bering.

**Wi-Fi qurilmalarni bir-biriga ulamaydi** (mehmonxona, universitet). Telefondan internet tarqatib, kompyuterni unga ulang.

**"Project is incompatible with this version of Expo Go".** Do'kondagi Expo Go yangi SDK'ga o'tgan. Android uchun mos versiya: [Expo Go 58.0.7 APK](https://github.com/expo/expo-go-releases/releases/download/Expo-Go-58.0.7/Expo-Go-58.0.7.apk). iPhone uchun loyihani yangilash kerak: `npx expo install expo@latest --fix`.

**8081 port band.** Boshqa terminalda ishlab turgan `npm run web` yoki `npm run phone`ni to'xtating.

**Umuman bo'lmadi.** [Havola usuli](FOYDALANISH.md#boshqa-odamga-havola-berish)dan foydalaning: u telefon brauzerida, har qanday internetda ochiladi.
