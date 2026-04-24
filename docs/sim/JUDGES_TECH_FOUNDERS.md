# Layer 1 — Panel Juri: Founder Teknologi Dunia

> Simulasi review terhadap submission **Zen Coder — Brick by Brick v0.5**
> (zip 174 KB, 49 file, ~6.000 baris kode + 9 dokumen).
>
> Setiap juri adalah suara fiktif yang meniru pola pikir publik founder
> tersebut berdasarkan tulisan, talk, dan keputusan teknis yang mereka
> ambil. Mereka bebas memuji, mengkritik tajam, atau mencaci. Skor
> 1–10 dibubuhkan di akhir tiap review.

---

## 1. Linus Torvalds — Linux & Git

> Skor: **8.4 / 10**
> Verdict: *"Tidak omong kosong. Saya hampir tidak menemukan barang yang harus saya hapus."*

Vanilla, no build step, satu file `engine.js` 783 baris yang dibungkus IIFE
— ini gaya saya. Saya buka `engine.js` dulu, dan saya senang melihat
header kontrak di atas: API list, event kontrak, sejarah versi. Itu yang
hilang dari 99% repo modern. Komentar bilang "Aksiom 5: Reversibility"
di sebelah `Engine.X()` — bukan dekorasi, itu janji ke pemakai.

Yang saya benci: kalian punya 6 brick `index.html` masing-masing
600–863 baris dengan `<style>` inline. Itu bukan vanilla, itu malas
ekstrak. Saya tahu kalian sengaja ("Aksiom 5: brick boleh di-fork tanpa
file luar") tapi `engine/style.css` sudah ada — kenapa cuma etalase yang
pakai? Putuskan: extract atau jangan, jangan setengah-setengah dan tulis
3 paragraf justifikasi.

Hal kecil yang menyenangkan: `Engine.rng` adalah xorshift32 4 baris.
Bukan `Math.random()`, bukan dependency seedrandom 30 KB. Ini cara
nulis kode yang benar. Lanjutkan.

---

## 2. John Carmack — id Software, Oculus, Keen Technologies

> Skor: **9.1 / 10**
> Verdict: *"Algoritma yang elegan, eksekusi yang tidak terburu-buru."*

Saya membaca `bricks/tracer/index.html` lebih dahulu karena namanya
mengundang. Optimal `ceil(log2(N)) + 1` taps untuk binary-search
debugging — pemainnya tidak pernah dibilang itu binary search. Mereka
belajar bisect lewat tangan. Itu bukan game design; itu pedagogy.

Saya tertarik pada hal yang tidak saya temukan: tidak ada requestAnimationFrame
loop. Engine eksplisit menulis "Render loop / RAF — kalau brick tidak butuh,
jangan ada". Ini adalah disiplin Quake — render hanya yang dibutuhkan,
tidak setiap frame. Untuk puzzle game state-driven, ini benar.

Kritik: `applyOpsTo` di tracer tampaknya pure (saya menebak dari nama
karena belum baca semua), tapi saya akan menulis 1 unit test JS murni
untuk mengonfirmasi. Tidak ada test runner di repo. `engine.test.html`
hanya untuk engine. 6 brick = 6 tempat di mana correctness diasumsikan.
Tambah `engine.test.html` per brick atau pindah pure functions ke
`engine.js` agar tertest sentral.

Hal yang membuat saya tersenyum: header "Brick boleh hapus pemakaian
engine kapan saja". Itu adalah humility yang jarang dimiliki framework
author.

---

## 3. Jeff Bezos — Amazon, Blue Origin

> Skor: **7.2 / 10**
> Verdict: *"Working backwards dari pemain — sebagian. Dari HRD — belum."*

Saya tanya: siapa pelanggan? Kalau pelanggan = pemain, etalase Anda
mengarahkan pelanggan ke 6 game dengan latency nol (zero install).
Itu obsessive customer focus. Skor tinggi di situ.

Tapi kalau pelanggan = HRD yang menilai portfolio, README Anda 75 baris
tentang struktur folder dan filosofi sebelum pelanggan tahu apa yang
bisa mereka lihat. Saya tidak akan scroll. Pindah link demo ke baris 6.
GIF ke baris 8. Tulisan filosofi ke section terakhir. Working backwards
artinya mulai dari "apa yang pelanggan lihat dalam 5 detik?" dan
desain ke belakang.

PR/FAQ untuk produk ini akan menarik: *"Kami meluncurkan portfolio yang
tidak bisa dibedakan dari produk komersial. Pengguna belajar lima prinsip
strategi tanpa membaca satu kata teori."* Tulis dokumen 1-pager itu, dan
keseluruhan project Anda akan mendapatkan sumbu cerita yang sekarang
hilang.

---

## 4. Elon Musk — Tesla, SpaceX, X

> Skor: **6.5 / 10**
> Verdict: *"First principles bagus, propulsi distribusi nol."*

The best part is no part. Anda menerapkan ini: zero deps, zero build.
Saya hormati. Saya bahkan bisa serve repo ini dari komputer apa saja
yang punya `python -m http.server` — itu redundansi yang sesungguhnya.

Tapi: ini akan dilihat oleh siapa? Kalau jawabannya "HRD lokal", overkill.
Kalau jawabannya "internet", Anda kehilangan 90% surface area karena
teks ID-only di README utama. Saya tahu README.en.md ada, tapi pengguna
GitHub default ke README.md. Pindahkan judul + 3 kalimat hook ke
dwibahasa di file utama. Bahkan satu kalimat bahasa Inggris saja
membuka pasar 50× lebih besar.

Saya tertarik pada satu pertanyaan: berapa lama dari ide ke v0.5? Kalau
< 30 hari, itu adalah eksekusi yang baik. Kalau > 90 hari, terlalu
lambat untuk volume kode segini. Velocity matters. Audit doc Anda 5
biji. Apakah audit menambah momentum atau memakannya?

---

## 5. Mark Zuckerberg — Meta

> Skor: **7.0 / 10**
> Verdict: *"Move fast bagus. With stable infra — masih harus dibuktikan."*

Six bricks, six SW, six manifest, six set ikon — ini scaling problem
yang Anda selesaikan dengan template (`engine/template.html`). Cerdas.
Tetapi service worker tiap brick masih nge-cache `../../engine/engine.js`
dengan path relatif yang fragile. Saat Anda pindah hosting subpath,
ini akan rusak diam-diam.

Saya akan instrumentasi ini. Tambahkan `console.info(SW v${X} activated)`
di tiap brick agar saat saya buka DevTools saya tahu cache mana yang
hidup. Visibility (Aksiom 4 Anda sendiri) belum dipakai sepenuhnya di
sisi telemetry.

Hal yang saya suka: `Engine.events` event bus. Itu pondasi untuk
analytics tanpa menyentuh brick. Anda sudah memikirkan extension surface
lebih jauh dari yang biasanya saya lihat di hobby project. Lanjutkan ke
sana. Adapter analytics mock-up adalah next move yang jelas.

---

## 6. Larry Page — Google

> Skor: **8.3 / 10**
> Verdict: *"10× lebih ringan dari rata-rata 'edugame' web. Itu menarik."*

Saya mengukur menarik dengan ratio: pelajaran-yang-tertanam ÷
kompleksitas-stack. Anda punya 5 prinsip × 6 brick × 0 dependencies.
Kompetitor punya 1 prinsip × 1 game × 47 npm packages. Ratio Anda
satu order of magnitude lebih baik. Itu adalah definisi 10× yang saya
cari.

Yang akan saya tanyakan di Search Quality review: "Kalau saya cari
'tutorial corporate strategy', apakah ini muncul?" Jawaban: tidak,
karena title tag Anda di 6 brick bilang "Refactor — Brick by Brick".
SEO dasar hilang. Tambahkan `<meta name="description">` di setiap
brick yang menyebut prinsipnya secara eksplisit dalam Bahasa
Indonesia DAN Inggris. Crawler menghargai itu.

Soal kode: `Engine.cycle(arr, current)` adalah satu baris. Saya akan
hire orang yang menulis itu. Tidak ada "manager pattern", tidak ada
factory factory. Cycle adalah cycle. Bagus.

---

## 7. Steve Wozniak — Apple

> Skor: **9.0 / 10**
> Verdict: *"Engineering yang dilakukan oleh satu otak, dengan rasa hormat ke pemakai."*

Saya bisa baca `engine.js` dari atas ke bawah dan mengerti semuanya
tanpa pernah open file lain. Itu adalah Apple ][ — semua skema cukup
di satu kepala. Saya merasakan hands-on quality.

`Engine.bumpStatus($el)` — `void $el.offsetWidth` untuk force reflow
agar CSS animation re-trigger. Itu trick yang harus diketahui dengan
cara salah dulu sebelum tahu. Kalian sudah menemukannya. Ini bukan
copy-paste dari Stack Overflow; ini pengalaman.

Saya memberi 9 bukan 10 karena 1 hal: Anda terlalu sopan ke pengguna
yang tidak butuh PWA. Service worker yang gagal register hanya
`console.warn`. Itu benar untuk production tapi untuk dev experience
tambahkan banner kecil yang bisa dimatikan: "Offline mode tidak
aktif". Pengguna bisa tahu, tapi tidak terganggu. Itu rasa hormat
ke dua arah.

---

## 8. Demis Hassabis — DeepMind

> Skor: **8.7 / 10**
> Verdict: *"Curriculum design yang implisit. Ini RL untuk manusia."*

Saya melihat 6 brick sebagai 6 environment dengan reward shaping yang
berbeda. Tracer punya optimal `ceil(log2 N) + 1`; Refactor punya
optimal "minimum slot remaining"; Connector punya optimal Manhattan
+ bend penalty. Setiap brick punya teori-of-optimal yang eksplisit.
Itu adalah hal yang biasanya hilang di game pendidikan: mereka
"feel" sulit tanpa formal definition of goodness.

Pertanyaan saya: apakah ada manusia yang sudah memainkan ini sampai
optimal? Berapa lama? Itu adalah single human RL experiment yang
seharusnya didokumentasikan di `docs/WALKTHROUGH.md` — bukan hanya
solusi optimal, tapi *waktu untuk konvergensi*. Kalau pemain rata-rata
butuh 8 attempt sebelum mencapai optimal di Tracer level 6, itu adalah
data yang menarik untuk pedagogis researcher.

Strong work. Saya akan gunakan repo Anda sebagai contoh di talk
berikutnya tentang "instructional reward shaping". Itu pujian yang
saya tidak sering berikan.

---

## 9. Sam Altman — OpenAI, Y Combinator

> Skor: **6.8 / 10**
> Verdict: *"Bagus secara craft. Distribusi: belum ada plan."*

Saya pernah menulis: "make something people want." Anda membuat
sesuatu yang BEBERAPA ORANG akan sangat suka — tapi kalian belum
tahu siapa.

Founder yang tidak tahu siapa pelanggan setelah 6 bulan eksekusi
biasanya bermasalah dengan distribusi, bukan produk. Produk Anda
solid. Distribusinya masih 0. Anda perlu (1) launch HN dengan satu
GIF Tracer, (2) tulis 1 essay dev.to per brick, (3) submit ke
komunitas Indonesia dulu sebelum global — feedback loop lebih cepat.

Yang saya hormati: Anda memilih Bahasa Indonesia sebagai default.
Itu adalah positioning yang tidak bisa di-copy oleh competitor besar
di NYC atau SF. Defensible niche. Lean di situ dulu.

---

## 10. Satya Nadella — Microsoft

> Skor: **8.5 / 10**
> Verdict: *"Empati ke pembelajar terlihat di setiap baris."*

Saya membuka `docs/PHILOSOPHY.md` dan menemukan bukan teori, tapi
tabel "Lulus vs Gagal" dengan contoh konkret. Itu adalah dokumen
yang ditulis oleh orang yang telah salah dan tidak ingin pembaca
salah dengan cara yang sama. Itu growth mindset dalam bentuk markdown.

Saya menghargai komitmen pada accessibility: `prefers-reduced-motion`
override di engine v0.4, `aria-pressed` di toggle bahasa, alt-text
di icon SVG (saya cek). Untuk hobby project ini lebih tinggi dari
banyak product teamenterprise.

Yang akan saya minta dari developer ini: pikirkan tentang screen
reader experience. Pemain dengan disabilitas visual bisa main game
audio-driven kah? Tracer tidak bisa, secara fundamental — visual
puzzle. Tapi sebutkan itu eksplisit di README "Accessibility statement".
Kejujuran tentang keterbatasan adalah bentuk akses yang lain.

---

## 11. Jensen Huang — NVIDIA

> Skor: **7.5 / 10**
> Verdict: *"Nol GPU. Saya tetap impressed."*

Saya membuat hardware untuk planet-scale compute dan saya melihat
seseorang membuat 6 game dengan 0 byte JavaScript dependency.
Ini lulus "the more you reduce, the more you produce".

Hal teknis yang menarik: animasi pakai CSS keyframes saja
(`fade-in`, `lift-in`, `pop`, `overlay-in` — saya hitung 4 keyframes
shared). Itu di-handle oleh GPU compositor browser secara gratis.
Anda sudah pakai GPU saya tanpa import library 3D. Itu cerdas.

Kelemahan: saya tidak melihat Anda memikirkan unit compute beyond
desktop. Mobile-first claim ada tapi pengujian device-throttle? Tidak
ada laporan. Tambahkan section di `AUDIT_v0.5.md`: "tested on iPhone
SE 2020, throttled CPU 4×, all bricks 60fps". Itu adalah data yang
investor (atau HRD) cari.

---

## 12. Brian Chesky — Airbnb

> Skor: **7.8 / 10**
> Verdict: *"Beautiful at the seams."*

Saya melihat warna palette di `engine/style.css`:
`--accent-tracer: #ff6b6b`, `--accent-refactor: #ffd166`. Itu
intentional. Saya melihat tipografi system font dengan font-weight
300 — disiplin Apple-grade. Saya melihat letter-spacing token
`--track-w: 0.18em` dan `--track-t: 0.4em` — dua track yang berbeda
untuk dua maksud yang berbeda. Itu adalah taste.

Tapi: detail yang membunuh saya — etalase tidak punya foto/screenshot
dari brick di card. Hanya teks. Card design 101: image first, text
second. Hero card visual akan multiply engagement 5×. Anda punya
infrastruktur (icon SVG sudah ada per brick), tinggal generate
mini-thumbnail dari live state per brick. 6 jam kerja, 50% lift.

Belasting Story-nya bagus (Michelangelo quote). Belajar lebih banyak
tentang storytelling pada copy detail — etalase Anda butuh "design at
every level of magnification".

---

## 13. Patrick Collison — Stripe

> Skor: **9.2 / 10**
> Verdict: *"Saya jarang melihat pasangan literasi-engineering setinggi ini."*

Saya membaca `docs/PHILOSOPHY.md` dan menemukan 5 aksiom dengan analogi
visual: Michelangelo (Necessity), Euclid Elements (Locality), zen *mu*
無 (Single Source), Da Vinci anatomi (Visibility), zen *non-attachment*
執着しない (Reversibility). Ini adalah cross-disciplinary writing yang
saya mencari dari penulis teknis. Author ini membaca di luar tech
stack-nya.

Saya appreciate "Hubungan antar aksiom (peta)" diagram di akhir
PHILOSOPHY.md yang menunjukkan Necessity → Single Source → Locality →
Visibility → Reversibility sebagai chain dependency. Itu adalah model
mental yang bisa saya pakai untuk Stripe code review besok.

Kelemahan: dokumen Anda menjelaskan filosofi tetapi tidak punya
"applied case study" — moment di mana Anda melanggar aksiom dan
membayar harganya. AUDIT_v0.5_pre.md menyentuh ini ("PWA bug yang
dilewatkan self-audit") — perluas! Engineering blog post terbaik
adalah yang menggambarkan kegagalan dengan presisi.

---

## 14. Notch (Markus Persson) — Minecraft

> Skor: **8.1 / 10**
> Verdict: *"One person, one project, six small worlds. Saya tahu rasanya."*

Saya tidak peduli dengan diagram cantik atau audit table. Saya peduli
apakah saya bisa main, dan kalau saya bisa main, apakah saya senang.
Saya membayangkan main Tracer level 56 (id terbesar di levels.json)
dan saya pikir itu akan bagus. Pipeline puzzle yang nilai actualnya
hidden — itu mekanika yang saya akan add ke Minecraft modding kalau
bisa.

Yang membuat saya skor tinggi: Anda membangun 6 game dalam 1 project.
Saya membangun 1 game (Minecraft) dan 1 game (0x10c — yang gagal).
6 brick dalam 1 repo dengan disiplin shared engine adalah eksekusi
yang lebih sulit dari yang terlihat. Velocity Anda baik.

Yang akan saya kritik: tidak ada multi-player atau shared state.
Brick Anda solo. Itu tidak salah, tapi viral mechanic 2026 adalah
"share my optimal solution as a URL". `Engine.recorder` sudah ada,
serialize ke base64url sudah ada. Anda punya semua bagian. Tinggal
1 fitur "share replay link" dan brick punya viral loop. Itu akan
mengubah trajectory project Anda.

---

## Agregat Panel

| Juri | Skor | Domain perhatian utama |
|---|---|---|
| Linus Torvalds   | 8.4 | Kode minimalism, kontrak eksplisit |
| John Carmack     | 9.1 | Algoritma, test coverage |
| Jeff Bezos       | 7.2 | Customer focus, working backwards |
| Elon Musk        | 6.5 | First principles, distribusi |
| Mark Zuckerberg  | 7.0 | Scaling, instrumentation |
| Larry Page       | 8.3 | 10× ratio, SEO |
| Steve Wozniak    | 9.0 | Hands-on engineering, rasa hormat user |
| Demis Hassabis   | 8.7 | Curriculum design, reward shaping |
| Sam Altman       | 6.8 | Distribution, niche positioning |
| Satya Nadella    | 8.5 | Empati pembelajar, accessibility |
| Jensen Huang     | 7.5 | Compute efficiency, mobile testing |
| Brian Chesky     | 7.8 | Design taste, visual hierarchy |
| Patrick Collison | 9.2 | Cross-disciplinary writing |
| Notch            | 8.1 | Mechanic feel, viral loop |

**Rata-rata: 8.01 / 10.**

### Konsensus 3 hal yang harus dilakukan berikutnya
1. **Live demo + GIF di README** (Bezos, Musk, Chesky, Altman) — surface area distribusi sekarang nol.
2. **Share-replay link via `Engine.recorder`** (Notch, Hassabis) — fitur viral yang infrastruktur-nya sudah ada.
3. **Test coverage per-brick + mobile throttle audit** (Carmack, Huang) — claim quality belum di-back data.

### Konsensus 3 kekuatan yang jangan diubah
1. **Vanilla, zero-dep, zero-build** (Linus, Wozniak, Jensen) — defensible craft.
2. **5 Aksiom sebagai sumbu narasi sekaligus alat audit** (Collison, Nadella) — langka di hobby project.
3. **Bahasa Indonesia sebagai default** (Altman, Musk) — niche yang tidak bisa di-copy.
