# Zen Coder — Brick by Brick

> Enam brick web kecil. Satu disiplin yang sama.

Enam mini-game di browser (Flow State, Guardian, Connector, Optimizer, Refactor, Tracer) yang masing-masing mengajarkan **satu prinsip strategi korporat** lewat mekanika murni — tanpa tutorial, tanpa teks panjang. Vanilla HTML/CSS/JS, **nol dependency, nol build step**.

[**Mainkan di etalase →**](./etalase/index.html) · [English README](./README.en.md)

---

## Quick start

```bash
# Bisa di-serve dengan tool apa saja yang menyajikan static file. Contoh:
python3 -m http.server 8000
# lalu buka http://localhost:8000/etalase/
```

Tidak ada yang perlu diinstall. Tidak ada `npm install`, `pip install`, `cargo build`. File yang Anda lihat = file yang dieksekusi browser.

---

## Enam brick

| # | Brick          | Pelajaran tersembunyi                       | Level |
|---|----------------|---------------------------------------------|-------|
| 1 | **Flow State** | Membaca dependency sebelum bertindak        | 7     |
| 2 | **Guardian**   | Filter sebelum tampung                      | 5     |
| 3 | **Connector**  | Routing minimum                             | 5     |
| 4 | **Optimizer**  | Operator yang tepat > kerja keras           | 5     |
| 5 | **Refactor**   | Hapus yang berlebihan tanpa mengubah hasil  | 6     |
| 6 | **Tracer**     | Debugging = binary search                   | 6     |

Tiap brick adalah PWA mandiri (installable, offline) di `bricks/<nama>/`. Bahasa antarmuka ID (default) dengan toggle EN di pojok kanan-atas tiap halaman.

---

## Struktur

```
zen-coder/
├── README.md            ← Anda di sini
├── README.en.md         ← English summary (1 layar)
├── LICENSE              ← MIT
├── favicon.svg          ← Favicon shared (etalase + brick)
├── opengraph.jpg        ← OG image untuk share
├── etalase/
│   └── index.html       ← Halaman pembuka, list 6 brick + 5 prinsip
├── engine/              ← Fondasi tipis yang dishare 6 brick
│   ├── engine.js        ← Engine.{ events, recorder, loadLevels, validateLevel, rng, t, setLang }
│   ├── style.css        ← Design tokens, reset minimum, keyframes
│   ├── template.html    ← Boilerplate brick baru (PWA + meta tag siap pakai)
│   └── engine.test.html ← Test bench browser-native (18 test)
├── bricks/
│   ├── flow-state/      ← Sortir cairan antar tabung      · 7 level
│   ├── guardian/        ← Filter aliran masuk pipeline    · 5 level
│   ├── connector/       ← Tarik jalur sumber → tujuan     · 5 level
│   ├── optimizer/       ← Susun operator → target         · 5 level
│   ├── refactor/        ← Hapus slot redundan dari pipeline · 6 level
│   └── tracer/          ← Debugging biner di pipeline operator · 6 level
└── docs/
    ├── PHILOSOPHY.md    ← 5 Aksiom yang mengikat semua
    ├── ROADMAP.md       ← Peta brick + langkah berikut
    ├── ENGINE.md        ← Cara pakai engine + audit
    ├── TUTORIAL.md      ← Cara membuat brick baru
    ├── WALKTHROUGH.md   ← Solusi tiap level (spoiler)
    ├── CHANGELOG.md     ← Riwayat versi engine
    ├── AUDIT_v0.4.md    ← Panel 6 reviewer untuk v0.4
    ├── AUDIT_v0.5_pre.md← Re-audit independen v0.4 (pre-v0.5)
    └── AUDIT_v0.5.md    ← Panel 6 reviewer untuk v0.5
```

---

## Filosofi singkat

5 Aksiom yang mengikat seluruh portofolio (lengkap di [`docs/PHILOSOPHY.md`](./docs/PHILOSOPHY.md)):

1. **Necessity** — kalau bisa dihapus, hapus.
2. **Locality** — efek harus terlihat di tempat penyebabnya.
3. **Single Source** — satu sumber kebenaran per topik. Jangan duplikat.
4. **Visibility** — gagal eksplisit, bukan diam-diam.
5. **Reversibility** — setiap perubahan harus bisa dibatalkan.

Engine, level, dokumen, struktur folder — semua diuji terhadap lima aksiom ini.

---

## Yang sengaja TIDAK ada

Akun · login · leaderboard publik · iklan · in-app purchase · framework · bundler · transpiler · tutorial teks panjang · push notification · achievement spam.

Kalau penasaran kenapa, baca `docs/PHILOSOPHY.md` (Aksiom 1: Necessity).

---

## Test bench

```
open engine/engine.test.html
```

Browser-native test untuk RNG determinism, event bus, level validator, recorder, dan persistence. Tanpa framework, tanpa runner. Hijau = lulus, merah = pesan eksplisit.

---

## Lisensi

MIT — lihat `LICENSE`.
