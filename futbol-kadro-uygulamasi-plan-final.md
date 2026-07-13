# Futbol Kadro Planlama & Transfer Pazarı Uygulaması — Teknik Plan (FINAL)

> Kendi markanız altında, sıfırdan yazılmış, gerçek kullanıcı/veritabanı/auth içeren tam kapsamlı uygulama.
> Veri kaynağı stratejisi: canlı Transfermarkt scraping **yok**. Gerçek oyuncu iskeleti için meşru API, piyasa değeri için kendi algoritmanız, Transfermarkt profiline yönlendirme için önceden yayınlanmış açık eşleştirme verisi kullanılıyor.

---

## 1. Ürün Kapsamı

| Modül | Açıklama |
|---|---|
| **Kadro / Diziliş Yönetimi** | Saha üzerinde formasyon kurma, sürükle-bırak oyuncu yerleştirme |
| **Oyuncu Yönetimi** | Gerçek oyuncu/kulüp verisiyle senkron profiller, istatistikler, dakika/rotasyon takibi |
| **Transfer Pazarı** | Oyuncu alım/satım, teklif verme, algoritmik piyasa değeri, bütçe kontrolü |
| **Dış Bağlantı** | Her oyuncu adı → doğru Transfermarkt profil linki (yeni sekmede) |
| **Kullanıcı & Takım Yönetimi** | Auth, takım profili, bütçe/gelir yönetimi |

---

## 2. Veri Kaynağı Stratejisi

**Katman 1 — Gerçek dünya iskeleti (salt-okunur, meşru API):**
- `football-data.org` ücretsiz katmanı → takım, kulüp, oyuncu isim/pozisyon/doğum tarihi
- Haftalık cron job ile senkronize edilir, kendi DB'de cache'lenir

**Katman 2 — Uygulama-içi ekonomi (özgün):**
- Piyasa değeri kendi formülünüzle hesaplanır (yaş × performans × sözleşme durumu)
- Gerçek € değil, oyun ekonomisi — dış kaynağa bağımlı değil

**Katman 3 — Transfermarkt'a dış bağlantı (canlı scraping yok):**
- Önceden yayınlanmış açık bir kimlik-eşleştirme veri seti (örn. Kaggle `player-scores` / benzeri açık `PlayerIdentity` kaynakları) **bir kere** indirilip DB'ye import edilir: `name`, `birthDate`, `transfermarktUrl`
- Kadroya oyuncu eklendiğinde isim + doğum tarihiyle bu tabloya karşı **fuzzy match** yapılır
- Eşleşme bulunursa oyuncunun `transfermarktUrl` alanı otomatik doldurulur
- Eşleşme bulunamazsa, Transfermarkt'ın kendi arama sayfasına yönlendiren bir link fallback olarak kullanılır
- **Hiçbir noktada uygulamanız çalışırken Transfermarkt'a canlı istek atmaz** — sadece önceden hazırlanmış statik bir eşleştirme tablosuna bakar

Bu üç katman sayesinde: gerçek isimler, kendi oyun ekonomisi, ve Transfermarkt'a doğru derin link — hepsi ToS riski taşımadan.

---

## 3. Teknoloji Yığını

| Katman | Teknoloji | Neden |
|---|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript | SSR/SSG, SEO, tek repo full-stack |
| UI | Tailwind CSS + shadcn/ui | Koyu tema hızlı kurulur |
| Taktik Tahtası | dnd-kit | Sürükle-bırak, dokunmatik destekli |
| Fuzzy Matching | Fuse.js | İsim eşleştirme (Transfermarkt linki için) |
| State Management | Zustand | Taktik/kadro state'i için hafif |
| Backend | Next.js Route Handlers | Ayrı servis gerekmez |
| ORM | Prisma | Tip-güvenli sorgular, migration |
| Veritabanı | PostgreSQL (Fly.io Postgres / Neon) | İlişkisel veri |
| Auth | Auth.js (NextAuth v5) | Email/şifre + OAuth |
| Dış Veri | football-data.org REST API | Gerçek takım/oyuncu iskeleti |
| Görsel Dışa Aktarma | html-to-image | Kadroyu PNG olarak paylaşma |
| Cron | Fly.io Machines scheduled job / Vercel Cron | Haftalık senkronizasyon |
| Deployment | Fly.io | Docker + PostgreSQL entegrasyonu |

---

## 4. Sistem Mimarisi

```
┌──────────────────────────────────────────────────┐
│                   Next.js App                      │
│  Client Components │ Server Components │ API Routes│
└───────────────────────┬────────────────────────────┘
                         │ Prisma Client
                         ▼
                ┌─────────────────┐
                │   PostgreSQL     │
                │ Team, Player,    │
                │ Lineup, Transfer,│
                │ PlayerIdentity   │
                └─────────────────┘
                    ▲            ▲
        haftalık    │            │  bir kereye mahsus
        sync job    │            │  import (statik dosya)
┌─────────────────┐ │            │ ┌──────────────────────┐
│football-data.org│─┘            └─│ Açık kimlik eşleştirme │
│  (salt-okunur)   │               │ veri seti (offline)    │
└─────────────────┘               └──────────────────────┘
```

---

## 5. Veritabanı Şeması (Prisma)

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  name         String
  createdAt    DateTime @default(now())
  teams        Team[]
}

model Team {
  id           String     @id @default(cuid())
  name         String
  budget       Decimal    @default(50000000)
  formation    String     @default("4-3-3")
  userId       String
  user         User       @relation(fields: [userId], references: [id])
  players      Player[]
  lineups      Lineup[]
  transfersOut Transfer[] @relation("SellerTeam")
  transfersIn  Transfer[] @relation("BuyerTeam")
}

model Player {
  id               String    @id @default(cuid())
  externalId       String?   @unique // football-data.org id
  name             String
  position         String
  age              Int
  birthDate        DateTime?
  rating           Int
  goals            Int       @default(0)
  assists          Int       @default(0)
  minutesPlayed    Int       @default(0)
  contractUntil    DateTime?
  photoUrl         String?
  marketValue      Decimal   @default(0)
  transfermarktUrl String?   // fuzzy-match sonucu otomatik doldurulur
  teamId           String?
  team             Team?     @relation(fields: [teamId], references: [id])
}

// Bir kereye mahsus import edilen açık eşleştirme verisi
model PlayerIdentity {
  id               String    @id @default(cuid())
  name             String
  birthDate        DateTime?
  transfermarktUrl String
  @@index([name])
}

model Lineup {
  id        String   @id @default(cuid())
  name      String
  formation String
  teamId    String
  team      Team     @relation(fields: [teamId], references: [id])
  positions LineupPosition[]
  createdAt DateTime @default(now())
}

model LineupPosition {
  id        String  @id @default(cuid())
  lineupId  String
  lineup    Lineup  @relation(fields: [lineupId], references: [id])
  playerId  String
  x         Float
  y         Float
  roleLabel String
}

model Transfer {
  id         String   @id @default(cuid())
  playerId   String
  fromTeamId String?
  fromTeam   Team?    @relation("SellerTeam", fields: [fromTeamId], references: [id])
  toTeamId   String?
  toTeam     Team?    @relation("BuyerTeam", fields: [toTeamId], references: [id])
  price      Decimal
  status     String   // "listed" | "pending" | "completed" | "cancelled"
  createdAt  DateTime @default(now())
}
```

---

## 6. Piyasa Değeri Hesaplama

```ts
// lib/marketValue.ts
function calculateMarketValue(player: Player): number {
  const base = POSITION_BASE_VALUE[player.position];
  const ageFactor = ageCurve(player.age);
  const perfFactor = 1 + (player.rating - 70) * 0.03;
  const minutesFactor = Math.min(player.minutesPlayed / 2500, 1.2);
  const contractFactor = contractDecay(player.contractUntil);

  return Math.round(base * ageFactor * perfFactor * minutesFactor * contractFactor);
}
```

Her gece bir job ile tüm oyuncular için yeniden hesaplanır, `Player.marketValue` güncellenir.

---

## 7. Transfermarkt Eşleştirme Modülü

```ts
// lib/matchTransfermarkt.ts
import Fuse from "fuse.js";

export function matchTransfermarktProfile(
  player: { name: string; birthDate?: Date | null },
  identityDb: PlayerIdentity[]
): string | null {
  const fuse = new Fuse(identityDb, { keys: ["name"], threshold: 0.3 });
  const candidates = fuse.search(player.name);

  const match = candidates.find(c =>
    !player.birthDate || sameDate(c.item.birthDate, player.birthDate)
  );

  return match?.item.transfermarktUrl ?? null;
}

export function transfermarktSearchUrl(playerName: string): string {
  const query = encodeURIComponent(playerName);
  return `https://www.transfermarkt.com/schnellsuche/ergebnis/schnellsuche?query=${query}`;
}
```

**Ne zaman çalışır:** Oyuncu football-data.org'dan senkronize edilirken veya kadroya ilk eklendiğinde bir kez çalışır, sonucu `Player.transfermarktUrl` alanına yazar. Her sayfa yüklemesinde tekrar hesaplanmaz.

**Component:**
```tsx
// components/players/PlayerLink.tsx
export function PlayerLink({ player }: { player: { name: string; transfermarktUrl?: string | null } }) {
  const href = player.transfermarktUrl ?? transfermarktSearchUrl(player.name);
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="hover:underline text-slate-100">
      {player.name}
    </a>
  );
}
```

---

## 8. Sayfa / Modül Haritası

| Route | Açıklama |
|---|---|
| `/` | Tanıtım sayfası |
| `/login`, `/register` | Auth |
| `/dashboard` | Takım özeti, bütçe, son transferler |
| `/kadro` | Taktik tahtası (oyuncu adları → Transfermarkt linkli) |
| `/oyuncular` | Oyuncu listesi + filtre |
| `/oyuncular/[id]` | Oyuncu detay/istatistik + Transfermarkt linki |
| `/transfer-pazari` | Satılık oyuncular, teklif verme |
| `/transfer-pazari/gecmis` | Geçmiş işlemler |
| `/ayarlar` | Takım adı, renk, profil |

---

## 9. Taktik Tahtası Implementasyonu

1. Saha, responsive `viewBox` ile SVG olarak render edilir
2. Oyuncu kartları `dnd-kit` ile draggable, `x/y` yüzdesel koordinat (0–100)
3. Formasyon preset'leri (`4-4-2`, `4-3-3`, `3-5-2`...) — formasyon değişince oyuncular preset'e oturur
4. Kart üzerindeki oyuncu adı `PlayerLink` component'i ile render edilir (tıklanınca Transfermarkt)
5. Kaydet: `Lineup` + `LineupPosition`
6. Paylaşım görseli: `html-to-image` ile PNG (not: dışa aktarılan görselde link çalışmaz, bu normal)

---

## 10. Transfer Pazarı Akışı

1. Oyuncu `listed` durumuna alınır → `Transfer` kaydı, fiyat = güncel `marketValue`
2. Diğer kullanıcı satın alma isteği gönderir
3. Sunucu tarafı kontroller: bütçe yeterli mi? oyuncu hâlâ `listed` mi? (Prisma `$transaction` ile race-condition koruması)
4. Onaylanırsa: bütçeler güncellenir, `Player.teamId` değişir, `Transfer.status = completed`
5. Transfer kartlarında da oyuncu adı Transfermarkt linkli gösterilir

---

## 11. Auth & Güvenlik

- Şifreler `bcrypt` ile hash
- Auth.js session (JWT/DB)
- Her mutasyon endpoint'inde server-side yetki kontrolü (kullanıcı sadece kendi takımı)
- Transfer/teklif endpoint'lerinde rate limiting
- football-data.org API key'i sadece server-side

---

## 12. Klasör Yapısı

```
src/
  app/
    (auth)/login/page.tsx
    (auth)/register/page.tsx
    dashboard/page.tsx
    kadro/page.tsx
    oyuncular/page.tsx
    oyuncular/[id]/page.tsx
    transfer-pazari/page.tsx
    api/
      auth/[...nextauth]/route.ts
      lineup/route.ts
      players/route.ts
      transfer/route.ts
      cron/sync-players/route.ts
  components/
    tactics-board/{Field.tsx, PlayerCard.tsx, FormationSelector.tsx}
    players/{PlayerList.tsx, PlayerCard.tsx, PlayerLink.tsx}
    transfer/{TransferCard.tsx, OfferModal.tsx}
    ui/
  lib/
    prisma.ts
    auth.ts
    marketValue.ts
    matchTransfermarkt.ts
    footballDataClient.ts
    validators/
  store/
    useLineupStore.ts
prisma/
  schema.prisma
  seed.ts
  identity-import/   # açık eşleştirme veri setinin bir kereye mahsus import script'i
```

---

## 13. Aşamalı Yol Haritası

**Faz 1 — Temel altyapı (1-2 hafta)**
- Next.js + TS + Tailwind kurulumu
- Prisma + PostgreSQL, temel şema (PlayerIdentity dahil)
- Auth.js kayıt/giriş

**Faz 2 — Veri senkronizasyonu (3-5 gün)**
- football-data.org API key alma
- `/api/cron/sync-players`: takım/oyuncu iskeletini çekip DB'ye yazma
- `marketValue.ts` ilk versiyonu

**Faz 3 — Transfermarkt Eşleştirme (2-3 gün)**
- Açık kimlik eşleştirme veri setini indirip `PlayerIdentity` tablosuna import
- `matchTransfermarkt.ts` fuzzy-match fonksiyonu
- Senkronizasyon sırasında otomatik `transfermarktUrl` doldurma

**Faz 4 — Oyuncu & Dashboard (1 hafta)**
- Oyuncu listesi/detay ekranları (PlayerLink component'i entegre)
- Dashboard: bütçe, kadro özeti

**Faz 5 — Taktik Tahtası (2-3 hafta, en kritik)**
- Saha bileşeni, formasyon preset'leri, dnd-kit
- Kaydet/yükle, PNG dışa aktarma

**Faz 6 — Transfer Pazarı (1-2 hafta)**
- Listeleme, satın alma akışı (transaction'lı)
- Bütçe validasyonu, geçmiş ekranı

**Faz 7 — Cilalama & Deploy (1 hafta)**
- Dark theme, mobil responsive
- PWA manifest (kendi marka)
- Fly.io deploy + scheduled sync job

---

## 14. İlk Somut Adım

1. Next.js projesini oluştur, Prisma şemasını uygula (Faz 1)
2. football-data.org'dan ücretsiz API key al
3. Açık kimlik eşleştirme veri setini bulup import script'ini yazmaya başla (Faz 3'ün hazırlığı)

Hazır olduğunuzda hangi adımdan koda geçelim?
