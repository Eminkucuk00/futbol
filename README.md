# ⚽ Futbol Kadro ve Takım Yönetimi Uygulaması

> **Geliştirici:** Mehmet Emin Küçük  
> **Platform:** Next.js (Web)  
> **Tarih:** Temmuz 2026  

---

### 🔴 [▶ UYGULAMAYI ÇALIŞTIR (Canlı Demo)](#)

> Yukarıdaki linke tıklayarak uygulamanın canlı sürümüne ulaşabilirsiniz. (Lütfen kendi linkiniz ile güncelleyin)

---

Modern web teknolojileri (Next.js & Prisma) kullanılarak geliştirilmiş, futbol takımlarının kadrolarını yönetmek, oyuncu verilerini veritabanında tutmak ve taktiksel dizilişleri organize etmek amacıyla tasarlanmış Full-Stack bir web uygulamasıdır. 

---

## 📸 Ekran Görüntüleri

| Kadro Ana Sayfası | Oyuncu Ekleme / Düzenleme | Taktiksel Görünüm |
|:---------:|:--------------:|:---------------:|
| ![Ana Sayfa](docs/ss1.png) | ![Oyuncu](docs/ss2.png) | ![Taktik](docs/ss3.png) |

| Diğer Görünümler 1 | Diğer Görünümler 2 |
|:---------:|:--------------:|
| ![Ekran 4](docs/ss4.png) | ![Ekran 5](docs/ss5.png) |

---

## 🚀 Projeyi Çalıştırma (Kurulum)

### Gereksinimler
- Node.js (v16 veya üzeri)
- npm veya yarn (Paket yöneticisi)

### Adım 1: Repoyu Klonlayın
```bash
git clone https://github.com/Eminkucuk00/futbol.git
cd futbol
```

### Adım 2: Gerekli Paketleri Yükleyin
```bash
npm install
```

### Adım 3: Çevre Değişkenleri (Veritabanı)
Proje dizininde `.env` isimli bir dosya oluşturun ve SQLite veya PostgreSQL bağlantınızı tanımlayın:
```env
DATABASE_URL="file:./dev.db"
```

### Adım 4: Veritabanını Hazırlayın
```bash
npx prisma generate
npx prisma db push
```

### Adım 5: Uygulamayı Başlatın
```bash
npm run dev
```
Uygulama otomatik olarak `http://localhost:3000` adresinde çalışmaya başlayacaktır.

---

## 🧠 Teknik Detaylar

| Özellik | Detay |
|---------|-------|
| **Frontend Mimarisi** | Next.js (App Router / Pages Router), React |
| **Backend & API** | Next.js API Routes (Serverless) |
| **Veritabanı & ORM** | Prisma ORM, SQLite |
| **Stil / Tasarım** | Tailwind CSS / CSS Modules |
| **Tip Güvenliği** | TypeScript (Sıkı Tip Kontrolü) |
| **Durum Yönetimi** | React State / Context API |

---

## 📂 Proje Yapısı

```
├── src/                    # Uygulamanın kaynak kodları (Sayfalar, Bileşenler)
├── prisma/                 # Veritabanı şemaları (schema.prisma)
├── public/                 # Statik dosyalar (Resimler, İkonlar)
├── package.json            # Proje bağımlılıkları ve scriptler
├── tailwind.config.ts      # Tailwind CSS yapılandırması
├── tsconfig.json           # TypeScript derleyici ayarları
├── dev.db                  # Yerel SQLite veritabanı dosyası
├── .env                    # Çevre değişkenleri (Gizli)
└── README.md               # Bu dosya
```

---

## ⚠️ Önemli Notlar

- Uygulama geliştirme (development) aşamasında yerel **SQLite** veritabanı kullanmaktadır. Canlıya alırken PostgreSQL veya MySQL gibi bir veritabanına bağlanabilir.
- Projede tamamen TypeScript kullanıldığı için veritabanı modelleriyle önyüz veri tipleri birbiriyle tam uyumlu çalışır.

---

## 🛠️ Kullanılan Teknolojiler

- **Next.js & React** - Modern Arayüz ve Sunucu Taraflı İşleme (SSR)
- **TypeScript** - Tip Güvenli JavaScript
- **Prisma** - Gelişmiş Veritabanı ORM
- **Tailwind CSS** - Hızlı ve modern UI tasarımı
