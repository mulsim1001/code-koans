# PROFILE — Sintesis dari Layer 1 + Layer 2

> Dokumen ini bukan CV. Ini adalah **cermin** — siapa yang dilihat oleh
> 14 founder teknologi global dan 16 arketipe MBTI saat mereka membaca
> kode, dokumentasi, dan keputusan author di **Zen Coder — Brick by Brick
> v0.5**. Dipakai untuk: refleksi diri, brief rekruter, bahan menulis bio
> yang jujur.

---

## Profil singkat (3 kalimat)

Engineer pelajar otodidak yang membuat kode minimal sebagai bentuk
penghormatan ke pembaca, mendokumentasikan keputusan dengan disiplin
yang langka di hobby project, dan memilih audience yang dia hormati
(Bahasa Indonesia) di atas audience yang lebih besar (English-default).
Kekuatannya bukan pada satu skill, tapi pada **kombinasi craft + tulisan
+ pedagogi** yang biasanya terpisah di tiga orang berbeda. Kelemahannya
konsisten: dia membangun lebih cepat dari dia mendistribusikan, dan
diam saat seharusnya bicara.

---

## Tipe inti yang muncul

Dari 30 reviewer (14 founder + 16 MBTI), arketipe yang paling sering
"melihat diri mereka sendiri" di project ini:

| Pola dominan | Bukti dari panel |
|---|---|
| **ISTP — virtuoso engineer** | Skor tertinggi di seluruh panel (9.5). Pujian: "ini cara komputer dimaksudkan untuk dipakai." Kode satu otak, tidak ada framework, tidak ada build step. |
| **INTP — system architect** | Skor 9.4. Pujian: 5 aksiom diuji sebagai sistem aksiomatik (konsisten ✓, hampir independen, hampir complete). |
| **ISTJ — disciplined documenter** | Skor 9.3. Pujian: 9 dokumen, audit ladder per-versi, CHANGELOG format keepachangelog.com. |
| **INFP — authentic maker** | Skor 9.1. Pujian: pemilihan Bahasa Indonesia sebagai default = "act of integrity" yang melawan tekanan ekonomi. |
| **INTJ — convergent visionary** | Skor 9.0. Pujian: 5 aksiom membentuk **rantai sebab-akibat**, bukan checklist. |

**Kesimpulan tipe:** *Craftsperson-pedagog dengan tulang punggung
disiplin SJ dan jiwa INFP*. Bukan satu tipe murni — kombinasi yang
jarang. Yang membuatnya kompatibel dengan banyak panel: setiap reviewer
menemukan **satu hal yang mereka kenali dari diri mereka sendiri** di
project ini.

---

## 5 Kekuatan utama (peringkat berdasarkan konsensus lintas-panel)

### 1. Craft murni & disiplin minimalisme
*Dipuji oleh: Linus, Carmack, Wozniak, Page, Jensen, ISTP, ISTJ — 7 reviewer dengan skor rata-rata 9.0.*

Vanilla HTML/CSS/JS, zero dependencies, zero build step. Setiap
keputusan teknis bisa dijustifikasi (xorshift32 4 baris vs library
seedrandom 30 KB; CSS animation pakai GPU compositor vs library 3D).
Quote Wozniak: *"Saya bisa baca engine.js dari atas ke bawah dan
mengerti semuanya tanpa pernah open file lain."*

### 2. Dokumentasi sebagai disiplin engineering
*Dipuji oleh: Collison, Nadella, ISTJ, INTJ — 4 reviewer dengan skor rata-rata 9.0.*

9 dokumen di `/docs`, audit ladder pre + post per versi, sejarah engine
v0.1→v0.4 di komentar header file. CHANGELOG dengan format Added/Changed/Removed
yang konsisten. Quote ISTJ: *"Ini adalah disiplin yang saya tuntut dari
engineer yang saya hire. Saya akan hire author ini."*

### 3. Koherensi sistem & cross-disciplinary writing
*Dipuji oleh: Collison, INTJ, INTP, INFJ — 4 reviewer.*

5 aksiom dibangun dengan analogi visual lintas-disiplin: Michelangelo,
Euclid, zen *mu*, Da Vinci, zen *non-attachment*. Diakhiri peta
dependensi antar aksiom. Quote Collison: *"Saya jarang melihat pasangan
literasi-engineering setinggi ini."*

### 4. Empati pembelajar (pedagogy implisit)
*Dipuji oleh: Hassabis, Nadella, INFJ, ENFJ — 4 reviewer.*

Project mengajar lewat mekanika yang dialami, bukan teks. Tabel
"Lulus vs Gagal" dengan contoh konkret. `prefers-reduced-motion`
override (untuk vestibular disorder), `aria-pressed` (untuk screen
reader). Quote Hassabis: *"Ini adalah RL untuk manusia. Curriculum
design yang implisit."*

### 5. Authenticity & integritas pemilihan audience
*Dipuji oleh: Musk, Altman, INFP, ENFP — 4 reviewer.*

Bahasa Indonesia sebagai default. MIT license. Tidak ada tagline
"AI-powered". Quote INFP: *"Author memilih siapa mereka mau bicara,
bukan siapa yang bisa membayar. Saya menghargai itu karena saya tahu
beratnya."*

---

## 4 Blind spot konsisten

### 1. Distribusi = 0
*Dikritik oleh: Bezos, Musk, Altman, ENTJ, ESTP — 5 reviewer dengan skor rata-rata 7.0 (terendah di panel).*

Project bagus secara craft, **tidak diluncurkan secara kompeten**. Tidak
ada live demo public. Tidak ada launch HN. Tidak ada GIF di README.
Quote Altman: *"Founder yang tidak tahu siapa pelanggan setelah 6 bulan
eksekusi biasanya bermasalah dengan distribusi, bukan produk."*

### 2. Tidak ada path monetisasi
*Dikritik oleh: ESTP — skor 7.5 (terendah di MBTI panel).*

MIT license tanpa dual-license. Tidak ada Pro version, tidak ada
sertifikasi, tidak ada workshop offering. Quote ESTP: *"Anda menulis
MIT dan tidak menyimpan revenue stream apa pun. Itu generosity yang
admirable tapi secara ESTP saya bilang: dual-license."*

### 3. Cerita / wajah manusia hilang
*Dikritik oleh: INFJ, ENFP, INFP — 3 reviewer dari NF quadrant.*

Tidak ada essay "WHY", tidak ada testimonial pemain, tidak ada JOURNAL
pengembangan. Quote ENFP: *"Project tanpa essay hanya adalah artifact.
Project DENGAN essay adalah movement."*

### 4. Onboarding pemula belum cukup ramah
*Dikritik oleh: ESFJ, Bezos — 2 reviewer.*

README mengasumsikan pembaca tahu PWA, service worker, xorshift32.
Tidak ada `QUICKSTART_PEMULA.md`. Quote ESFJ: *"Untuk pemula Indonesia
yang baru lulus bootcamp, itu jurang."*

---

## Role fit (cocok / kurang cocok)

### Sangat cocok
| Role | Alasan dari panel |
|---|---|
| **Senior IC engineer (backend, infrastructure, library author)** | Carmack, Wozniak, Linus signals — craft engineering depth. |
| **Tech lead tim kecil (3-7 orang)** | ESTJ "shipping discipline" + ISTJ "audit trail" + INTJ "convergent vision". |
| **Engineering writer / technical author** | Collison "literasi-engineering setinggi ini", PHILOSOPHY.md kualitas publishable. |
| **Developer educator / DevRel di tools company** | Hassabis "curriculum design", ENFJ "potensi bootcamp", Nadella "empati pembelajar". |
| **Open source maintainer of opinionated libraries** | Wozniak hands-on, ENTP "extension surface", INTP "koherensi sistem". |

### Kurang cocok (perlu pasangan komplementer)
| Role | Kenapa |
|---|---|
| **Growth hacker / Marketer in Residence** | Distribusi blind spot konsisten 5/30 reviewer. |
| **Sales engineer / Solutions architect** | ENFJ/ESTP signals lemah. |
| **Founder yang butuh fundraise & pitch heavy** | Charisma metric tidak terbaca dari project. |
| **Manager fast-moving consumer product** | Velocity bagus, tapi style "audit per rilis" lebih cocok di B2B / dev tools. |

### Pasangan komplementer ideal
- Co-founder / partner ESTP/ENTJ untuk distribusi & monetisasi.
- Designer ENFP/ISFP untuk visual story & viral moment (Chesky note: *"design at every level of magnification"*).

---

## Sinyal hire — kalau Anda HRD, baca ini

5 sinyal yang panel sebut sebagai *"langka di hobby project"*:

1. **Self-audit ladder per rilis** (ISTJ, ESTJ) — pre-audit independen sebelum rilis berikutnya, bukan sekadar self-assessment di akhir. Bahkan banyak engineer senior tidak melakukan ini.
2. **Honesty about regression** (ESTJ) — CHANGELOG mendokumentasikan klaim lama yang gagal, bukan menghapusnya. *Accountability standar tinggi.*
3. **Cross-disciplinary literacy** (Collison) — author membaca di luar tech stack-nya (zen, Renaissance art, Greek mathematics).
4. **Restraint** (Linus, Wozniak) — tidak menambah fitur sebelum perlu. Hampir setiap baris bisa dijustifikasi.
5. **Empati teknis ke pembaca masa depan** (ISFJ) — `aria-pressed`, `prefers-reduced-motion`, comment yang menjelaskan *kenapa*, bukan *apa*.

**Pertanyaan interview yang akan menggali kandidat ini dengan baik:**
- "Ceritakan satu keputusan teknis yang Anda batalkan setelah ditulis. Kenapa?"
- "Bagaimana Anda menulis komentar di kode? Tunjukkan satu yang Anda banggakan."
- "Saat Anda tidak setuju dengan reviewer code, bagaimana Anda merespons?"

**Pertanyaan yang TIDAK akan menggali kandidat ini dengan baik:**
- Pertanyaan whiteboard algoritma kompetisi (kekuatan dia di sistem, bukan trik).
- Pertanyaan "jelaskan startup idea Anda dalam 60 detik" (kekuatan dia di depth, bukan pitch).

---

## Quote highlights — paragraf yang bisa dipakai di bio

> *"Project ini punya niat moral yang jelas: mengajar disiplin tanpa
> khotbah. Itu adalah penolakan halus terhadap industri tutorial yang
> membombardir pemula dengan teori."*
> — INFJ

> *"Engineer Indonesia membangun 6 game web tanpa dependency untuk
> mengajarkan disiplin coding yang dia lihat hilang dari industri."*
> — ENFP (suggested lede)

> *"Saya jarang melihat pasangan literasi-engineering setinggi ini.
> Author ini membaca di luar tech stack-nya."*
> — Patrick Collison

> *"Ini adalah cara komputer dimaksudkan untuk dipakai. Saya respect."*
> — ISTP

---

## Skor agregat

|  | Layer 1 (founder) | Layer 2 (MBTI) | Gabungan |
|---|---:|---:|---:|
| Rata-rata | 8.01 | 8.65 | **8.34 / 10** |
| Skor tertinggi | Patrick Collison 9.2 | ISTP 9.5 | ISTP 9.5 |
| Skor terendah | Elon Musk 6.5 | ESTP 7.5 | Elon Musk 6.5 |

**Spread (max − min) = 3.0.** Cukup tinggi → menunjukkan project ini
**polarizing**: orang yang menghargai craft akan sangat menghargai;
orang yang fokus distribusi akan kurang impressed. Itu profil author
yang punya posisi yang jelas.

---

## Saran karier 90 hari (sintesis konsensus)

Berdasarkan blind spot yang paling sering disebutkan, prioritas ranked:

### Bulan 1 — Distribusi (perbaiki blind spot terbesar)
- [ ] Deploy live demo ke URL public.
- [ ] Tambahkan 6 GIF (1 per brick) di README.
- [ ] Tulis essay 1500 kata "WHY" untuk dev.to.
- [ ] Submit ke Hacker News dengan judul yang sudah disuggest panel.

### Bulan 2 — Cerita & manusia
- [ ] Wawancara 1 pemain. Tulis testimonial.
- [ ] Buat `docs/JOURNAL.md` dengan 10 entri reflektif.
- [ ] Submit ke Tech in Asia / Indonesian dev community.

### Bulan 3 — Multiplier
- [ ] Buat `engine/new-brick.js` script generator.
- [ ] Tulis `docs/INSTRUCTOR_GUIDE.md` untuk bootcamp.
- [ ] Reach out 3 bootcamp Indonesia untuk pilot kurikulum.

**Yang TIDAK perlu dilakukan** (panel sepakat ini sudah cukup):
- Refactor besar engine.
- Migrasi ke framework.
- Menambah brick lebih dari 7.
- Test runner kompleks (cukup `engine.test.html` style).

---

## Penutup — yang panel tidak katakan tapi terlihat

Tidak ada reviewer yang bilang author **butuh validasi**. Project
ini ada karena author ingin project ini ada, bukan karena ingin viral.
Itu adalah motivasi yang sehat dan langka. Pertahankan itu sambil
mengerjakan blind spot — distribusi adalah skill yang bisa dipelajari.
Integritas tidak.
