<div align="center">
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</div>

<h1 align="center">Futbol Kadro ve Takım Yönetimi Uygulaması ⚽</h1>

<p align="center">
  Modern web teknolojileri (Next.js & Prisma) kullanılarak geliştirilmiş, kapsamlı bir <b>Futbol Kadro ve Takım Yönetimi</b> web uygulaması.
</p>

---

## 🚀 Proje Hakkında

Bu proje, futbol takımlarının kadrolarını yönetmek, oyuncu verilerini tutmak ve taktiksel dizilişleri organize etmek amacıyla geliştirilmiş Full-Stack bir web uygulamasıdır. Server-side rendering (SSR) ve modern React mimarisi kullanılarak yüksek performanslı ve SEO uyumlu bir deneyim sunar.

Kullanıcılar yeni oyuncular ekleyebilir, mevcut kadroyu veritabanı üzerinden güncelleyebilir ve takımın genel durumunu interaktif bir arayüz üzerinden takip edebilirler.

## ✨ Temel Özellikler

- **Gelişmiş Oyuncu Yönetimi (CRUD):** Veritabanı üzerinden oyuncu ekleme, silme, düzenleme ve listeleme işlemleri.
- **Modern ve Hızlı Arayüz:** Next.js sayesinde sayfalar arası anında geçiş ve optimize edilmiş yükleme süreleri.
- **Tip Güvenliği:** Projenin tamamında TypeScript kullanılarak hata oranı minimize edilmiştir.
- **Güçlü Veritabanı Mimarisi:** Prisma ORM ile güvenli ve performanslı veritabanı sorguları (SQLite / PostgreSQL uyumlu).

## 🛠 Kullanılan Teknolojiler

- **Frontend:** Next.js (React), TypeScript, CSS Modules / Tailwind (Tasarım tercihi)
- **Backend:** Next.js API Routes (Serverless)
- **Veritabanı & ORM:** Prisma ORM, SQLite (Geliştirme ortamı için)
- **Paket Yöneticisi:** npm / yarn

## ⚙️ Kurulum ve Çalıştırma

Projeyi kendi ortamınızda çalıştırmak için aşağıdaki adımları takip edin:

### Ön Koşullar
- Node.js (v16 veya üzeri) yüklü olmalıdır.

### Adımlar

1. **Projeyi Klonlayın:**
   ```bash
   git clone https://github.com/Eminkucuk00/futbol.git
   cd futbol
   ```

2. **Bağımlılıkları Yükleyin:**
   ```bash
   npm install
   ```

3. **Çevre Değişkenlerini Ayarlayın:**
   Proje dizininde `.env` isimli bir dosya oluşturun ve veritabanı bağlantı cümlenizi girin:
   ```env
   DATABASE_URL="file:./dev.db"
   ```

4. **Veritabanını Hazırlayın:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Uygulamayı Başlatın:**
   ```bash
   npm run dev
   ```

6. **Tarayıcıda Görüntüleyin:**
   Uygulama `http://localhost:3000` adresinde çalışmaya başlayacaktır.

## 📸 Ekran Görüntüleri

*(Projenin arayüzüne ait ekran görüntüleri buraya eklenecektir.)*

---
*Bu proje Emin Küçük tarafından geliştirilmiştir.*
