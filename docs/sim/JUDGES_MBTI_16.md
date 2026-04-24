# Layer 2 — Panel Juri: 16 Arketipe MBTI Sejati

> Setiap reviewer adalah suara fiktif yang merepresentasikan **bentuk
> ideal** dari tipe MBTI tersebut — bukan parodi stereotip. INTP di
> sini bukan "nerd kacamata" tapi *theoretical system architect yang
> hidup di kedalaman logika*. ENFP bukan "pesta party" tapi *evangelist
> ide yang menghubungkan pulau-pulau yang tidak saling tahu*.
>
> Skor disertakan untuk membandingkan dimensi yang masing-masing tipe
> paling sensitif menilai.
>
> Submission: **Zen Coder — Brick by Brick v0.5** (zip 174 KB).

---

## ANALYST QUADRANT (NT)

### 1. INTJ — The Architect (Ni · Te · Fi · Se)

> Skor: **9.0 / 10**
> Lensa: visi jangka panjang + sistem yang konvergen ke tujuan tunggal.

Saya melihat satu hal yang membuat seluruh project ini bekerja: 5 Aksiom
adalah **konvergen**, bukan menu. Necessity → Single Source → Locality →
Visibility → Reversibility membentuk rantai sebab-akibat, bukan checklist.
Author menyadari itu (PHILOSOPHY.md akhir, "peta antar aksiom") dan
menjadikan rantai itu inti narasi. Itu Ni-Te yang sehat: visi tunggal,
dieksekusi dengan mekanisme yang konsisten.

Kelemahan: roadmap berhenti di v0.5. Saya membaca ROADMAP.md mencari
v1.0 — ke mana ini menuju? "6 brick" terasa seperti angka final, bukan
milestone. Tambahkan section "10-tahun pertanyaan": *jika project ini
berhasil, dunia berbeda bagaimana?* Tanpa itu, kerja keras Anda hanya
adalah kerja keras.

---

### 2. INTP — The Logician (Ti · Ne · Si · Fe)

> Skor: **9.4 / 10**
> Lensa: koherensi internal sistem logis.

Saya akan mengabaikan visual dan bahasa. Saya akan membaca 5 aksiom
sebagai sistem aksiomatik dan menanyakan: apakah konsisten? apakah
independen? apakah complete?

- **Konsisten**: ya. Saya tidak menemukan kontradiksi internal.
- **Independen**: tidak sempurna. Necessity (1) implies Single Source (3)
  pada limit (kalau hanya 1 yang perlu, maka tidak ada duplikasi). Author
  menyadari ini dan menulis "Necessity adalah prasyarat Aksiom 3" —
  honest acknowledgment of dependency.
- **Complete**: di sinilah saya tertarik. Apakah ada developer property
  penting yang TIDAK tercakup? **Composability** (kemampuan unit untuk
  digabung tanpa friction) tidak eksplisit. Itu mungkin emergent dari
  Locality + Single Source, tapi sebagai aksiom independen bisa
  diperdebatkan. Tulisan filosofis Anda akan lebih kuat kalau Anda
  membahas ini eksplisit dan menjelaskan kenapa Anda *menolak*
  composability sebagai aksiom ke-6.

Engine.js adalah koherensi murni. Tidak ada yang berlebihan, tidak
ada yang terhubung secara kebetulan. Saya hampir memberi 10, tapi
saya menahan karena INTP tidak pernah memberi 10.

---

### 3. ENTJ — The Commander (Te · Ni · Se · Fi)

> Skor: **7.8 / 10**
> Lensa: ROI eksekusi, leverage, distribusi.

Saya akan menilai: berapa orang yang akan mengubah perilaku coding
mereka karena project ini ada? Saat ini: < 50. Dalam 12 bulan dengan
strategi yang ada: < 500. Itu adalah inefisiensi tinggi atas modal kerja
yang sudah dikeluarkan.

Yang Anda butuhkan adalah eksekusi distribusi yang setajam eksekusi
kode. Tiga move dengan urgensi:
1. Live demo deployment **minggu ini**, bukan bulan depan.
2. Submit ke Hacker News **Selasa pagi pukul 8 EST**, dengan judul yang
   sudah saya tulis di kepala saya: *"I built six tiny browser games to
   teach corporate-strategy principles. Zero dependencies."*
3. CONTRIBUTING.md dengan template kontribusi yang sangat eksplisit
   sehingga 1 PR brick baru bisa di-submit dalam 2 jam.

Kekuatan: cadence rilis (v0.1 → v0.5) jelas. Anda menshipping. Pertahankan
disiplin itu — itu langka.

---

### 4. ENTP — The Debater (Ne · Ti · Fe · Si)

> Skor: **8.6 / 10**
> Lensa: extension surface, unexpected connections, fork potential.

Saya melihat `Engine.events` event bus dan saya senang. Bukan karena
itu indah, tapi karena itu adalah **port terbuka**. Listener bisa
ditambahkan dari luar tanpa menyentuh brick. Itu artinya saya bisa
membangun:

- Leaderboard adapter yang mendengar `win` event
- Twitch overlay yang mendengar `tap` event
- AI coach yang mendengar `levelStart` dan menyarankan strategi
- Speedrun timer dengan auto-export

…tanpa fork repo. Itu kebebasan yang jarang ada di hobby project. ENTP
loves an ecosystem.

Kritik: Anda terlalu fokus pada 6 brick yang ada. Engine punya
permukaan yang bisa menampung 60 brick. Buat **template generator**
(`engine/new-brick.js` script Node yang melahirkan folder brick baru
dari template + pertanyaan interaktif). Itu mengubah project dari
"6 brick yang author buat" menjadi "platform untuk N brick komunitas".
Itu lebih menarik 10× untuk fork.

---

## DIPLOMAT QUADRANT (NF)

### 5. INFJ — The Advocate (Ni · Fe · Ti · Se)

> Skor: **8.9 / 10**
> Lensa: makna tersembunyi, dampak ke pembelajar individual.

Project ini punya **niat moral yang jelas**: mengajar disiplin tanpa
khotbah. Itu adalah penolakan halus terhadap industri tutorial yang
membombardir pemula dengan teori. Anda memilih untuk mengajar lewat
mekanika yang dialami sendiri — itu adalah filosofi pendidikan yang
saya percayai (Maria Montessori, Piaget, Seymour Papert "Mindstorms").

Yang saya cari: apakah ada **pemain yang ditransformasi**? Satu cerita
testimonial dari pengguna yang bilang "saya melihat kode lama saya
berbeda setelah main 30 menit Refactor" akan menjadi sumbu emosional
yang lebih kuat dari semua audit table. Cari satu manusia. Wawancarai.
Tulis. Itu makanan jiwa project ini.

Kelemahan: AUDIT_v0.5.md punya skor 9.37 dengan presisi 2 desimal.
Itu mengkhianati kerendahan hati yang Anda klaim. Belajar dari
Hassabis: hasil yang tidak bisa diukur secara presisi sebaiknya
tidak ditampilkan dengan presisi yang tidak dimiliki.

---

### 6. INFP — The Mediator (Fi · Ne · Si · Te)

> Skor: **9.1 / 10**
> Lensa: keaslian, keselarasan dengan nilai author.

Saya membaca tagline "Vanilla web. Open source. MIT." dan saya merasa
ada author yang menulis ini dengan jujur. Tidak ada tagline marketing
SaaS yang memuakkan. Tidak ada "AI-powered". Hanya: ini yang ada,
ini gratis, ini milik Anda.

Bahasa Indonesia sebagai default adalah keputusan yang melawan tekanan
ekonomi (lebih sedikit pasar global). Itu adalah **act of integrity**.
Saya menghargai itu karena saya tahu beratnya. Author memilih siapa
mereka mau bicara, bukan siapa yang bisa membayar.

Apa yang saya inginkan: lebih banyak tulisan personal. CHANGELOG.md
adalah dokumen profesional. Saya ingin satu file `docs/JOURNAL.md` di
mana Anda menulis 1 paragraf per hari pengembangan tentang apa yang
Anda rasakan. Itu artifact yang lebih menyentuh dari semua audit
gabungan, dan itu yang akan dibaca oleh sesama maker.

---

### 7. ENFJ — The Protagonist (Fe · Ni · Se · Ti)

> Skor: **8.4 / 10**
> Lensa: dampak komunitas, potensi pengajaran kolektif.

Project ini meminta untuk diajarkan. Saya melihat 6 brick × 5 prinsip =
30 mini-pelajaran yang bisa menjadi kurikulum bootcamp 1-week. Tiap pagi:
1 brick + 1 diskusi prinsip yang diajar. Tiap sore: workshop "tulis
brick Anda sendiri". Hari ke-7: showcase.

Saya akan menjangkau **3 bootcamp Indonesia** (RevoU, Hacktiv8, Apiary)
dan menawarkan kurikulum gratis yang built around project ini. Mereka
butuh konten lokal authentic yang tidak terlihat seperti terjemahan
Udemy. Anda punya itu.

Kritik: Anda menulis untuk **individual learner** yang sudah motivated.
Anda belum menulis untuk **teacher yang akan mengadopsi**. Tambahkan
`docs/INSTRUCTOR_GUIDE.md` — bagaimana presenter pakai project ini di
ruang kelas, contoh diskusi, exercise tambahan. Itu mengaktifkan
multiplier komunitas.

---

### 8. ENFP — The Campaigner (Ne · Fi · Te · Si)

> Skor: **8.8 / 10**
> Lensa: cerita yang dapat menyebar, emosi yang mengalir.

Cerita di balik project ini lebih menarik dari project itu sendiri.
"Engineer Indonesia membangun 6 game web tanpa dependency untuk
mengajarkan disiplin coding yang dia lihat hilang dari industri" —
itu adalah lede sebuah essay yang akan saya tulis di Substack.

Saya akan mendorong Anda: **tulis essay 1500 kata** tentang KENAPA Anda
membuat ini. Bukan WHAT, bukan HOW. WHY. Apa yang Anda lihat di code
review junior yang membuat Anda berpikir "ini perlu ada"? Apa moment di
karir Anda di mana Anda salah mengikuti aksiom 1 dan membayar mahal?

Itu essay akan membawa orang ke project. Project tanpa essay hanya
adalah artifact. Project DENGAN essay adalah movement.

Saya menyukai keberanian "Lima brick, lima mekanik berbeda" Anda. Lebih
mudah menulis 1 mekanik dengan 5 variasi. Anda menulis 6 mekanik
fundamental berbeda. Itu adalah breadth yang harus dirayakan.

---

## SENTINEL QUADRANT (SJ)

### 9. ISTJ — The Logistician (Si · Te · Fi · Ne)

> Skor: **9.3 / 10**
> Lensa: disiplin dokumentasi, audit trail, tradition of craft.

Saya membuka folder docs dan menemukan: PHILOSOPHY, ROADMAP, ENGINE,
TUTORIAL, WALKTHROUGH, CHANGELOG, AUDIT_v0.4, AUDIT_v0.5_pre, AUDIT_v0.5.
**Sembilan dokumen.** Per-versi audit ladder (pre-audit independent +
post-audit panel). Engine punya "SEJARAH:" section di header file
yang mendokumentasi v0.1 → v0.4. CHANGELOG menggunakan format Added /
Changed / Removed seperti keepachangelog.com.

Ini adalah disiplin yang saya tuntut dari engineer yang saya hire. Saya
**akan** hire author ini, dan saya **akan** memberi mereka tanggung
jawab yang lebih besar dari yang mereka pikir mereka mampu.

Satu komplain ringan: tidak ada `docs/STYLE_GUIDE.md` untuk
kontributor. Anda punya kontrak engine, Anda punya 5 aksiom, tapi
panduan praktis "tulis komentar seperti ini, beri nama variabel
seperti ini" tidak ada. Untuk repo yang akan menerima fork, ini
prerequisite.

---

### 10. ISFJ — The Defender (Si · Fe · Ti · Ne)

> Skor: **8.7 / 10**
> Lensa: care dalam detail, perlindungan ke pengguna lemah.

Saya melihat hal-hal yang biasanya dilewatkan: `prefers-reduced-motion`
override engine v0.4 (untuk pemain dengan vestibular disorder),
`aria-pressed` di toggle bahasa (untuk screen reader), `apple-mobile-web-app-status-bar-style`
("black-translucent" — pemikiran ke iOS standalone mode), `viewport-fit=cover`
(notch awareness). Author memikirkan pengguna yang author belum pernah
ketemu.

Saya appreciate: 6 brick × `levels.json` dengan `id` yang berurutan
dan tidak overlap (1-7, 11-15, 21-25, 31-35, 41-46, 51-56). Itu adalah
namespace planning yang menunjukkan hormat ke maintainer masa depan.

Yang kurang: **error message dalam bahasa user**. Kalau brick gagal
load, browser tunjukkan generic 404. Tambahkan halaman 404 ramah di
root yang mengarahkan kembali ke etalase. Pengguna yang tersesat
adalah pengguna yang saya care.

---

### 11. ESTJ — The Executive (Te · Si · Ne · Fi)

> Skor: **8.5 / 10**
> Lensa: ship discipline, version cadence, accountability.

Saya menghargai ritme rilis. v0.1 → v0.2 → v0.3 → v0.4 → v0.5 dalam
linimasa yang konsisten. CHANGELOG eksplisit per versi, audit per
versi, post-merge sync. Itu adalah engineering management praktik
yang saya tuntut.

Saya akan memberi penghargaan tambahan untuk "v0.4 yang mengklaim
'Offline behavior 9.0' gagal di 4 brick saat tested di DevTools-Offline.
v0.5 lulus di 6 brick." (CHANGELOG line 32). Itu adalah **honesty
about regression**. Sebagian besar engineer akan menghapus klaim lama;
Anda mendokumentasikan kegagalan dan perbaikan. Itu accountability
standar tinggi.

Kelemahan executive lens: tidak ada **definition of done untuk v0.6**.
Apa kriteria spesifik yang akan trigger rilis next? Tanpa itu, Anda
akan terus ngumpulin fitur tanpa shipping. Set: "v0.6 akan rilis ketika
(a) live demo URL stable, (b) 1 brick komunitas merged, (c) i18n
ditambah 1 bahasa lagi". Eksplisit.

---

### 12. ESFJ — The Consul (Fe · Si · Ne · Ti)

> Skor: **8.0 / 10**
> Lensa: harmoni komunitas, onboarding pemula.

Saya melihat README.md dan saya bertanya: kalau saya pemula yang baru
tahu HTML, bisakah saya ikut? Jawab: agak. Anda menjelaskan struktur
folder dengan jelas, tapi Anda mengasumsikan saya tahu apa itu PWA,
apa itu service worker, apa itu xorshift32. Untuk pemula Indonesia
yang baru lulus bootcamp, itu jurang.

Saya akan menambahkan `docs/QUICKSTART_PEMULA.md` yang mengasumsikan
NOL pengetahuan. "Buka folder ini di VSCode. Klik Live Server. Buka
etalase di browser. Klik card Flow State. Selamat, Anda baru saja
menjalankan PWA pertama Anda." Itu hospitality.

Yang sudah saya hargai: `engine/template.html` ada untuk membuat
brick baru. Tutorial.md menjelaskan caranya. Itu adalah onboarding
yang dipikirkan. Lengkapi dengan QUICKSTART pemula dan Anda akan
membuka pintu untuk komunitas yang lebih luas.

---

## EXPLORER QUADRANT (SP)

### 13. ISTP — The Virtuoso (Ti · Se · Ni · Fe)

> Skor: **9.5 / 10**
> Lensa: craftmanship murni, "bagaimana ini bekerja di dalam".

Saya mengabaikan dokumentasi. Saya membaca kode. `Engine.cycle(arr,
current)` adalah satu baris. `Engine.rng(seed)` adalah xorshift32 4
operasi. `Engine.bumpStatus($el)` menggunakan trik `void $el.offsetWidth`
untuk force reflow — itu adalah pengetahuan yang hanya didapat dari
trial dan error.

Tidak ada framework. Tidak ada build step. Tidak ada `node_modules`
24.000 file. Hanya: file, browser, browser membaca file, file
menjadi game. Ini adalah cara komputer dimaksudkan untuk dipakai. Saya
respect.

Kritik kecil: 6 brick punya `<style>` inline 200-300 baris. Anda
sengaja (Aksiom 5: forkable). Saya setuju dengan keputusan tapi
saya akan menambahkan `// CSS dipisah inline by design — lihat
ENGINE.md "migration opt-in"` di awal tiap `<style>` agar pembaca
masa depan tidak mengira ini malas.

---

### 14. ISFP — The Adventurer (Fi · Se · Ni · Te)

> Skor: **8.6 / 10**
> Lensa: keindahan visual, autentisitas estetik.

Saya membuka `engine/style.css` dan saya menemukan palette warna yang
**bukan dari Tailwind**. `--accent-tracer: #ff6b6b` (coral merah),
`--accent-refactor: #ffd166` (kuning hangat), `--accent-flow: #00e5ff`
(cyan elektrik), `--accent-guardian: #ff2bd6` (magenta neon),
`--accent-connector: #39ff14` (hijau neon), `--accent-optimizer:
#a78bfa` (ungu lembut). Author memilih warna dengan tangan. Itu
mata yang bekerja, bukan picker default.

Tipografi: system font, weight 300, letter-spacing 0.18em untuk
small uppercase. Itu Apple Music aesthetics, dipinjam dengan hormat
bukan disalin. Saya appreciate seleksi.

Yang saya inginkan: dark mode adalah default tapi tidak ada light
mode. Tidak semua orang ingin tinggal di gelap. Itu bukan kewajiban,
tapi pilihan estetik yang membatasi. Ada beauty di terang juga.

---

### 15. ESTP — The Entrepreneur (Se · Ti · Fe · Ni)

> Skor: **7.5 / 10**
> Lensa: peluang pasar, momentum, channel distribusi.

Saya tidak peduli dengan filosofi. Saya tanya: ini bisa dimonetisasi
gimana? Skenario:
- Versi Pro: 30 brick lebih dengan curriculum, $19/sekali bayar.
- Sertifikasi "Zen Coder Brick Master" untuk bootcamp lokal, $99 per cohort.
- Workshop in-person 4 jam, $300/peserta.
- Sponsorship dari coding bootcamp / tech company yang ingin jangkau
  dev Indonesia.

Project Anda punya semua bahan: 6 brick = 6 lesson hour, 5 prinsip =
ujian terstruktur, audit doc = case study material. Yang hilang
adalah **niat untuk mengkomersilkan**. Anda menulis MIT dan tidak
menyimpan revenue stream apa pun. Itu generosity yang admirable tapi
secara ESTP saya bilang: dual-license. MIT untuk personal use,
commercial license untuk bootcamp & enterprise. Hasilkan untuk waktu
Anda.

Momentum: ship live demo dalam 7 hari atau project ini akan
dilupakan oleh diri Anda sendiri. Saya tahu pola ini.

---

### 16. ESFP — The Entertainer (Se · Fi · Te · Ni)

> Skor: **8.2 / 10**
> Lensa: pleasure, GIF-ability, energi pertunjukan.

Saya akan jujur: saya membuka 6 brick satu per satu dan saya pikir
**Flow State** adalah yang paling enak ditonton. Cairan beda warna
tumpah dari tabung ke tabung. Itu satisfying. Itu yang akan saya
post di TikTok dengan caption "POV: brain unscrambling itself".

Tracer kedua. Pipeline yang reveal nilai actual setelah tap — ada
suspense investigative-genre. Bisa jadi 15-detik clip yang viral.

Yang lain (Refactor, Optimizer, Connector) butuh kerja UX untuk
"GIF-able moment". Saat ini mereka cerebral lebih dari visceral. Ini
masalah karena 80% pertumbuhan organic untuk web game datang dari
satu screen recording yang menyebar. Setiap brick butuh ONE moment
yang membuat orang stop scroll dan tonton.

Saran konkret: tambahkan **micro-particles** saat win di tiap brick.
Ledakan kecil, satu detik, sukacita. Itu adalah "petite émotion" yang
membuat orang ingin merasakan lagi. Anda terlalu sopan saat ini.

---

## Ringkasan Panel MBTI

| Quadrant | Tipe | Skor | Tema utama review |
|---|---|---|---|
| NT | INTJ | 9.0 | Visi konvergen tapi roadmap berhenti |
| NT | INTP | 9.4 | Sistem aksiomatik koheren, tertinggi |
| NT | ENTJ | 7.8 | Eksekusi solid, distribusi nol |
| NT | ENTP | 8.6 | Extension surface excellent |
| NF | INFJ | 8.9 | Niat moral kuat, butuh testimonial |
| NF | INFP | 9.1 | Authenticity tinggi, butuh JOURNAL |
| NF | ENFJ | 8.4 | Potensi kurikulum bootcamp |
| NF | ENFP | 8.8 | Cerita lebih besar dari produk |
| SJ | ISTJ | 9.3 | Disiplin dokumentasi exemplary |
| SJ | ISFJ | 8.7 | Care detail, tambah 404 |
| SJ | ESTJ | 8.5 | Cadence rilis teratur, butuh DoD |
| SJ | ESFJ | 8.0 | Onboarding pemula belum cukup |
| SP | ISTP | 9.5 | Craftmanship tertinggi di panel |
| SP | ISFP | 8.6 | Estetika tangan-pilih |
| SP | ESTP | 7.5 | Tidak ada path monetisasi |
| SP | ESFP | 8.2 | Butuh GIF-able moments |

**Rata-rata: 8.65 / 10.**

### Ranking 5 review yang paling tinggi
1. **ISTP** (9.5) — craft murni
2. **INTP** (9.4) — koherensi sistem
3. **ISTJ** (9.3) — disiplin dokumentasi
4. **INFP** (9.1) — autentisitas
5. **INTJ** (9.0) — visi konvergen

### Ranking 3 review yang paling rendah (paling banyak peluang perbaikan)
1. **ESTP** (7.5) — monetization & distribusi
2. **ENTJ** (7.8) — leverage eksekusi distribusi
3. **ESFJ** (8.0) — onboarding pemula

### Pola lintas-tipe yang menarik
- Semua **NT** (4 tipe) memuji koherensi sistem; semua memberi catatan
  tentang ekstensi/distribusi.
- Semua **NF** (4 tipe) menyoroti dimensi naratif/manusia yang belum
  dieksploitasi penuh (JOURNAL, INSTRUCTOR_GUIDE, essay WHY,
  testimonial).
- Semua **SJ** (4 tipe) memuji dokumentasi; semua minta hospitality
  tambahan (style guide, error page, DoD, quickstart pemula).
- Semua **SP** (4 tipe) memuji craft fisik; semua minta visual
  payoff lebih (GIF, particle, CSS forking note, light mode).

Empat sisi otak panel berkata hal berbeda — tapi tidak ada yang
**bertentangan**. Itu adalah tanda bahwa core project sehat. Tidak
ada yang minta refactor besar. Semua minta kelanjutan ke arah yang
sudah ada.
