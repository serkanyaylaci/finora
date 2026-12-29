# Finora — Kişisel Gelir, Gider ve Bütçe Takip Uygulaması

React Native, JavaScript ve Expo SDK 55 ile geliştirilmiş, SQLite tabanlı çevrimdışı öncelikli (offline-first) ve isteğe bağlı Supabase bulut eşitlemeli mobil finans takip uygulaması.

## Özellikler

- **Altı Ekranlı Yapı:** Özet, İşlem, Geçmiş, Cüzdan, Plan ve Hesap.
- **SQLite Veri Bütünlüğü (`src/schema.js`, `src/repo.js`):** Tutarlar tam sayı kuruş olarak saklanır; cüzdan transferleri tek satırda (`wallet` → `dest`) tutulur, toplam bakiyeyi değiştirmez ve aylık gider raporuna katılmaz. Yazma işlemleri `withExclusiveTransactionAsync` ile atomiktir.
- **İş Kuralları (`src/model.js`):** Kuruş dönüşümü, binlik ayırıcı reddi, artık yıl dahil tarih doğrulaması (`YYYY-MM-DD`) ve aylık gelir/gider/kategori raporlaması.
- **Cihaz Hizmetleri (`src/device.js`):** Yerel abonelik hatırlatma bildirimi, biyometrik/cihaz ekran kilidi ve Türkçe uyumlu (UTF-8 BOM, `;` ayraçlı, formül korumalı) CSV dışa aktarma.
- **Bulut Eşitleme (`src/cloud.js`, `cloud.sql`):** Supabase Auth + PostgreSQL Satır Düzeyinde Güvenlik (RLS) ile kullanıcı başına sürümlü (`rev`) JSONB defter eşitlemesi ve sürüm çakışması koruması.
- **Açık ve Koyu Tema (`src/theme.js`):** Dolar yeşili vurgulu açık (`daylight`) ve koyu (`night`) tema.

## Ekran Görüntüleri

| Tanıtım | Özet (`2.874,50 ₺`) | Yeni İşlem (Transfer) |
| :---: | :---: | :---: |
| ![Tanıtım](screenshots/01_tanitim.png) | ![Özet](screenshots/02_ozet.png) | ![İşlem](screenshots/03_islem.png) |

| Geçmiş | Cüzdanlar | Planlar | Hesap (Koyu Tema) |
| :---: | :---: | :---: | :---: |
| ![Geçmiş](screenshots/04_gecmis.png) | ![Cüzdan](screenshots/05_cuzdan.png) | ![Plan](screenshots/06_plan.png) | ![Hesap Koyu Tema](screenshots/07_hesap_koyu.png) |

## Kurulum ve Çalıştırma

```powershell
npm ci
npx expo install --check
npx expo start --go
```

Özel geliştirme istemcisi ile çalıştırmak için:

```powershell
npx expo start --dev-client
```

## Otomatik Testler ve Paketleme

Node.js 24 yerleşik `node:test` ve `node:sqlite` modülleriyle çalıştırılır:

```powershell
npm test
npx expo export --platform android
```

Örnek test çıktısı:

```text
✔ Kuruş dönüşümü
✔ Geçersiz tutar
✔ Artık yıl
✔ Transfer ve başka ay rapora girmez
✔ Boş ay sıfır rapor döndürür
✔ Şema iki kez kurulabilir
✔ Transfer toplamı korur
✔ Yinelenen kayıt geri alınır
✔ Aynı cüzdana transfer engellenir
✔ Temiz kopya ve sürüm
ℹ tests 10 | pass 10 | fail 0
```

## Bulut Eşitleme Kurulumu (İsteğe Bağlı)

1. Supabase projesinde `cloud.sql` dosyasını SQL Editor'da bir kez çalıştırın.
2. `.env.example` dosyasını `.env` olarak kopyalayıp `EXPO_PUBLIC_SUPABASE_URL` ve `EXPO_PUBLIC_SUPABASE_KEY` (publishable key) değerlerini doldurun.
3. `.env`, `node_modules/`, `.expo/` ve imzalama anahtarları `.gitignore` ile dışlanmıştır.
