# Roadmap — Zen Coder

> Enam brick web kecil, satu disiplin yang sama.
> Dokumen ini adalah peta hidup: arsitektur, status, dan langkah berikut.

---

## Tesis

Buat **enam web game kecil** yang masing-masing **mengajarkan satu prinsip strategi korporat** lewat mekanika murni — bukan tutorial, bukan teks panjang. Pemain belajar lewat tangan.

Lima Aksiom mengikat seluruh portfolio (lihat `PHILOSOPHY.md`).

---

## Peta Enam Brick

| # | Brick          | World           | Pelajaran                                  | Status     |
|---|----------------|-----------------|--------------------------------------------|------------|
| 1 | **Flow State** | The Architect   | Membaca dependency sebelum bertindak       | 7 level ✅ |
| 2 | **Guardian**   | The Guardian    | Filter sebelum tampung — data integrity    | 5 level ✅ |
| 3 | **Connector**  | The Connector   | Routing minimum — komunikasi rapi          | 5 level ✅ |
| 4 | **Optimizer**  | The Optimizer   | Pilih operator, bukan kerja keras          | 5 level ✅ |
| 5 | **Refactor**   | The Refactorer  | Hapus yang berlebihan tanpa mengubah hasil | 6 level ✅ |
| 6 | **Tracer**     | The Tracer      | Debugging biner — bisect = log₂(N)         | 6 level ✅ |

Setiap brick adalah **PWA mandiri** dengan service worker, manifest, dan installable shell.

---

## Detail per Brick

### 1. Flow State — *The Architect*
- **Mekanika.** Sortir cairan antar tabung sampai tiap tabung satu warna.
- **Pelajaran.** Lihat seluruh papan dulu. Eksekusi ketika urutan sudah jelas.
- **Level.** 7 hand-crafted, dari tutorial 4 langkah sampai L7 "Cermin" 14 langkah.

### 2. Guardian — *The Guardian*
- **Mekanika.** Antrian item masuk pipeline; pemain memutar filter (cycle 3 state) supaya hanya jenis yang dibutuhkan tembus ke demand. Setiap tap menambah biaya — optimum sering **0 tap**.
- **Pelajaran.** *Kalau filter sudah benar, jangan disentuh.* Diam adalah keputusan.
- **Level.** 5: tutorial → tahan godaan → multi-pipeline.

### 3. Connector — *The Connector*
- **Mekanika.** Tarik kabel dari sumber ke tujuan di grid kecil; kabel bisa tikung. Optimum = panjang Manhattan minus penalti tikungan.
- **Pelajaran.** Routing minimum. Jangan over-engineer komunikasi.
- **Level.** 5: lurus → satu tikungan → tiga jalur paralel.

### 4. Optimizer — *The Optimizer*
- **Mekanika.** Susun *N* slot operator (`+a`, `×b`) dari palette, hasil akhir harus = target. Optimum = jumlah slot terkecil.
- **Pelajaran.** Operator yang tepat mengalahkan operator yang banyak. Urutan penting.
- **Level.** 5: tutorial → urutan kali/tambah → tiga lompatan.

### 5. Refactor — *The Refactorer*
- **Mekanika.** Pipeline pre-filled (input → N slot operator → output) yang sudah menghasilkan target. Pemain menonaktifkan slot satu per satu; kalau hasil tetap = target → diterima, kalau meleset → tap ditolak (shake). Win otomatis saat slot aktif tinggal `optimal`.
- **Pelajaran.** Refactoring adalah disiplin: yang paling sederhana sama benar dengan yang paling rumit, tapi lebih murah dirawat.
- **Level.** 6: pemanasan → kali-satu → multi-redundan → 5-slot final.

---

## Yang Sengaja TIDAK Ada

- ❌ Akun, login, leaderboard publik (tracking lokal cukup)
- ❌ Iklan, in-app purchase, gacha
- ❌ Framework, bundler, transpiler
- ❌ Tutorial teks panjang — semua diajarkan lewat level
- ❌ Notifikasi push, achievement spam

Aksiom 1 (Necessity) menolak semuanya.

---

## Engine Bersama (`engine/`)

Sejak v0.3 setiap brick mewarisi pondasi yang sama:

- `engine.js` — namespace `Engine.{ events, recorder, loadLevels, validateLevel, rng }`.
- `style.css` — variabel CSS, tipografi, palet.
- `template.html` — boilerplate brick baru (PWA + meta tag siap pakai).
- `engine.test.html` — test browser native untuk RNG determinism, event bus, level loader.

Kontrak singkat:
- **Events.** `Engine.events.on(name, fn)` / `.emit(name, payload)`. Brick wajib emit `levelStart` saat level dimulai dan `win` saat level diselesaikan. (Sebelum v0.5 dokumen ini sempat menyebut `level:start`/`level:complete`/`level:fail`; nama itu tidak pernah diimplementasi — `levelStart`/`win` adalah satu-satunya kontrak resmi.)
- **Recorder.** `Engine.recorder.start(levelId)` mencatat input ke localStorage; berguna untuk replay & debug.
- **Loader.** `Engine.loadLevels('./levels.json')` → array tervalidasi (lempar error eksplisit kalau format salah — Aksiom 4).
- **RNG.** xorshift32 deterministic (seed). Sama input, sama output, selalu.

Detail lengkap & hasil audit ada di `ENGINE.md`.

---

## Status Saat Ini (release v0.5)

- ✅ **Enam brick** lengkap (Flow State, Guardian, Connector, Optimizer, Refactor, **Tracer**), semua PWA dengan SW yang meng-cache engine.js, semua level solvable.
- ✅ Etalase satu pintu (`index.html`) dengan list 6 brick + i18n.
- ✅ Engine v0.4 di-share oleh keenam brick + modul i18n (ID ↔ EN, default ID).
- ✅ Dokumen disiplin: 1 PHILOSOPHY, 1 ROADMAP, 1 ENGINE, 1 WALKTHROUGH, 1 CHANGELOG, 1 README, 1 README.en, 2 AUDIT (v0.4, v0.5).
- ✅ Test bench `engine/engine.test.html` hijau (18/18).
- ✅ A11y mini-pass: `aria-label` di shell button + `prefers-reduced-motion` override.
- ✅ Lisensi MIT, `.gitignore` lengkap.

---

## Selanjutnya — Sudah opsional

Enam brick sudah cukup untuk membuktikan tesis (dan menutup loop disiplin
debugging). Kalau mau lanjut:

- **Brick 7: Migrator** (eksperimen) — ubah satu skema data tanpa break N consumer; mengajar reversibility & adapter pattern.
- **Bahasa ke-3** — struktur i18n sudah siap (`{id, en}` di kamus engine), pilihan bahasa berikutnya = pilihan audience, bukan engineering.

Tidak ada commitment. Enam brick = cerita yang lengkap dengan capstone debugging.

---

## Konvensi Handoff

Tiap perubahan signifikan:
1. Update `CHANGELOG.md` (versi semver).
2. Kalau mengubah engine: update `ENGINE.md` + tambah test di `engine.test.html`.
3. Kalau menambah level: pastikan tervalidasi `Engine.validateLevel` & lulus playtest BFS (Flow State) atau manual (Guardian/Connector/Optimizer).
4. README utama tidak perlu diubah kecuali struktur top-level berubah.

Aksiom 3 (Singularity) — satu sumber kebenaran per topik. Jangan duplikat.
