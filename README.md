# Görev Takip Sistemi – Mobil

[![CI](https://github.com/sedattcakir/TaskTrackingMobile/actions/workflows/ci.yml/badge.svg)](https://github.com/sedattcakir/TaskTrackingMobile/actions/workflows/ci.yml)

[Görev Takip Sistemi](https://github.com/sedattcakir/TaskTrackingSystem) web uygulamasının mobil sürümü. React Native ve TypeScript ile yazıldı, verileri Firebase'de tutuyor.

> **In English:** Mobile version of my task tracking system, built with React Native, TypeScript and Firebase. Role-based access is enforced by Firestore security rules, which are covered by automated tests.

## Özellikler

- E-posta ve şifre ile giriş, **Admin** ve **Personel** rolleri
- **Admin:** görev ekleme ve düzenleme, proje ve kullanıcı ekleme, işlem kayıtlarını görme
- **Personel:** kendisine atanan görevleri görme ve durumlarını güncelleme

## Teknolojiler

- React Native 0.85, React 19, TypeScript
- React Navigation, React Hook Form, Zod
- Firebase Authentication, Cloud Firestore, Cloud Functions
- Jest, Firestore Emulator, GitHub Actions

## Yetkilendirme

Yetkiler arayüzde değil, sunucu tarafında uygulanır:

- [`firestore.rules`](firestore.rules): personel yalnızca kendisine atanan görevleri okur ve bu görevlerde yalnızca durumu değiştirir. Projeleri, kullanıcıları ve işlem kayıtlarını admin yönetir.
- [`functions/index.js`](functions/index.js): kullanıcı ekleme isteğinde oturum token'ı ve admin rolü doğrulanır.

## Klasör yapısı

```
src/
  context/      Oturum yönetimi
  navigation/   Ekran geçişleri ve role göre sekmeler
  screens/      Ekranlar
  services/     Firebase işlemleri
  theme/        Ortak renkler ve stiller
functions/      Cloud Functions
rules-tests/    Firestore kural testleri
```

## Kurulum

Gerekenler: Node.js 22+, [React Native Android ortamı](https://reactnative.dev/docs/set-up-your-environment) ve bir Firebase projesi.

1. Repoyu indir ve bağımlılıkları kur:

   ```bash
   git clone https://github.com/sedattcakir/TaskTrackingMobile.git
   cd TaskTrackingMobile
   npm install
   ```

2. Firebase'de e-posta/şifre ile girişi ve Firestore'u aç. Kendi `google-services.json` dosyanı `android/app/` klasörüne koy, `src/services/userService.ts` içindeki fonksiyon adresini kendi projene göre değiştir.

3. Kuralları ve fonksiyonu yayınla:

   ```bash
   npm install --prefix functions
   npx firebase-tools deploy --only firestore:rules,functions --project <proje-id>
   ```

4. İlk admini Firebase konsolundan ekle: Authentication'da kullanıcı oluştur, ardından Firestore'da `users/<kullanıcının UID'si>` belgesine `name`, `email` ve `role: "Admin"` alanlarını yaz.

5. Uygulamayı başlat:

   ```bash
   npm start
   npm run android
   ```

## Testler

```bash
npm test                                  # birim testleri
cd rules-tests && npm ci && npm test      # Firestore kuralları (Java 21 gerekir)
```
