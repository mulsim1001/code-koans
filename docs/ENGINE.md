# Zen Engine

Bukan framework, bukan library — satu fondasi tipis yang dishare enam brick.

> Pola yang sama akan ditulis berulang kali. Engine ada untuk mencegah pengulangan itu, tidak lebih.

---

## Isi `engine/`

```
engine/
├── engine.js         # Namespace Engine.{ events, recorder, loadLevels, validateLevel, rng }
├── style.css         # Variabel CSS, tipografi, palet
├── template.html     # Boilerplate brick baru (PWA + meta tag siap pakai)
└── engine.test.html  # Test browser native — RNG determinism, event bus, level loader
```

---

## Membuat brick baru — 6 langkah

```bash
cp engine/template.html bricks/<nama-brick>/index.html
```

1. **Buka file**, ubah `<title>`, `<h1>` di login, dan `STORAGE_KEY`.
2. **Cari semua `@@ BRICK @@`** — di sinilah Anda menulis (~6 lokasi):
   - `LEVELS = [...]` — konfigurasi level
   - `buildLevel(cfg)` — generate state awal
   - `isWin(state)` — kondisi menang
   - `renderBoard()` — render gameplay ke DOM
   - state variable gameplay
   - `showResults()` — scoring & hint setelah menang
3. **Tambah CSS spesifik** di blok `@@ BRICK @@ — game-specific styling`.
4. **Tambah event handler interaksi** sendiri (klik board, drag, dll). Engine tidak mengasumsikan model interaksi.
5. **Siapkan 3 file PWA pendamping** (`manifest.webmanifest`, `sw.js`, `icon.svg`).
6. **Audit 5 Aksiom**, tulis ke header file (komentar inline). Skor < 20/25 = refactor.

---

## Yang disediakan engine

| Bagian | Fungsi | Aksiom utama |
|---|---|---|
| Design tokens | Palet, tracking, spacing seragam | 3 (Single Source) |
| Motion keyframes | `fade-in, pop, overlay-in, lift-in` | 1 (Necessity) |
| Login flow | Nama → localStorage → load profile | 5 (Reversibility) |
| Persistence | `loadAll/saveAll/persist`, satu key per brick | 3 |
| RNG xorshift32 | Level deterministik dari seed | 4 (Visibility) |
| `cycle()` helper | Item berikut di array dengan wrap | 1 |
| `bootSession()` | Orchestrator load + start (terpisah dari `loadProfile`) | 4 |
| PWA wiring | Link manifest+icon di head, registrasi SW di script | 1 |
| Overlay shell | Animasi cascade + tombol primer/sekunder | 1 |
| Event bus | `Engine.events.{on,off,emit}` cross-brick | 1, 3 |
| Validator | `Engine.validateLevel(schema, cfg, label)` | 4 |
| Recorder | `Engine.recorder.start/stop`, replay-ready | 1 |
| i18n (v0.4) | `Engine.t / tt / setLang / applyI18nToDOM / installLangToggle` | 3, 5 |
| A11y (v0.4) | Auto-inject `prefers-reduced-motion` override | 1 |

---

## Yang TIDAK disediakan engine (sengaja)

| Tidak ada | Alasan | Aksiom |
|---|---|---|
| Sound system | Tahan godaan; tambah saat brick benar-benar perlu | 1 |
| Animation library | Keyframes CSS cukup | 1 |
| Solver / scoring | Tiap mekanika punya scoring berbeda | 2 |
| Render loop / RAF | Kalau brick tidak butuh, jangan ada | 1 |
| Difficulty / tutorial generic | Belum tahu polanya | 1 |
| Tema light/dark switch | Belum jadi masalah konkret | 1 |
| State management library | `let` + functions cukup | 1 |

---

## Kontrak engine ↔ brick

Brick wajib menyediakan 5 fungsi:

```js
function buildLevel(cfg)  // pure: cfg → state
function isWin(state)     // pure: state → bool
function renderBoard()    // dari state → DOM #board
function showResults()    // overlay setelah menang (boleh override)
// ...plus event handler interaksi spesifik
```

Engine helper yang boleh dipakai brick (semua pure):

```js
rng(seed)              // xorshift32, return () => float [0..1)
cycle(arr, current)    // item berikut di array, wrap ke awal
loadProfile(name)      // set state user/levelIdx/bestMoves dari storage
bootSession(name)      // loadProfile + startLevel (orchestrator)
persist()              // simpan {levelIdx, bestMoves} user aktif
bumpStatus()           // animasi pop di counter status
```

---

## Event bus & validator (v0.3)

Brick yang opt-in emit 3 lifecycle event di titik standar:

```js
// di startLevel():
Engine.events.emit("levelStart", { brick, level });

// di handler tap (setelah move valid):
Engine.events.emit("tap", { brick, level, kind, ...detail });

// di showResults():
Engine.events.emit("win", { brick, level, taps, optimal });
```

Konsumen subscribe tanpa modifikasi brick:

```js
const off = Engine.events.on("win", payload => console.log(payload));
off(); // unsubscribe
```

Validator level (cegah UI rusak diam-diam):

```js
const SCHEMA = { id: "number", label: "string", optimal: "number", ... };
LEVELS.forEach((cfg, i) => Engine.validateLevel(SCHEMA, cfg, "<brick>.L" + cfg.id));
```

Salah field → `throw Error` eksplisit di boot.

---

## Snippet PWA pendamping

Engine tidak menyediakan default — setiap brick punya nama, deskripsi, scope sendiri (Aksiom 3).

### `manifest.webmanifest`

```json
{
  "name": "<NAMA>",
  "short_name": "<SHORT>",
  "description": "<DESKRIPSI>",
  "start_url": "./index.html",
  "scope": "./",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#0f0f10",
  "theme_color": "#0f0f10",
  "lang": "id",
  "icons": [
    { "src": "./icon.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any maskable" }
  ]
}
```

### `sw.js`

```js
const CACHE = "<nama-brick>-v1";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];

self.addEventListener("install", e =>
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))));

self.addEventListener("activate", e =>
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))));

self.addEventListener("fetch", e =>
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))));
```

### `icon.svg`

Aspect ratio 1:1, `viewBox 0 0 64 64`, background `#0f0f10`, foreground monokrom putih, padding ~10% untuk maskable.

---

## Saat brick "tumbuh keluar" engine

**Boleh** — override `showResults`, tambah render functions, tambah konstanta sendiri.

**Tidak boleh:**
- Mengubah `STORAGE_KEY` di tengah jalan (akan menghapus profile pemain)
- Menulis ke `localStorage` di luar `persist()` (Aksiom 3 violated)
- Mengandalkan urutan file CSS — semua harus self-contained di `<style>`

---

## Saat engine perlu di-update

Kalau pola baru muncul di **2 brick atau lebih**, dia layak masuk engine. Kalau hanya 1 brick, dia tetap brick-spesifik.

Update engine = update `template.html` + tulis entry di `CHANGELOG.md`.

Brick yang sudah ada **tidak otomatis sync**. Pemilik brick yang putuskan kapan migrasi (Aksiom 5).

---

## Audit Engine vs 5 Aksiom

Skala 1 (gagal) – 5 (lulus penuh). Audit-diri.

| Aksiom | v0.1 | v0.2 | v0.3 | v0.4 | Catatan |
|--------|------|------|------|------|---------|
| 1 — Necessity      | 5 | 5 | 5 | 5 | Setiap helper lulus tes "kalau dihapus, ada brick yang menulisnya kembali?" Sample size ≥ 2. i18n v0.4 lulus karena 6 brick + etalase semua butuh ID/EN. |
| 2 — Locality       | 5 | 5 | 4.5 | 4.5 | v0.3 menambah state internal `_listeners` untuk event bus. v0.4 menambah `_toggleEl` + `Engine.lang` — terkonfinasi via API publik `setLang/tt/installLangToggle`. Trade-off didokumentasikan. |
| 3 — Single Source  | 5 | 5 | 5 | 5 | `cycle()`, PWA wiring, event bus, dan kamus i18n = satu sumber kebenaran masing-masing. Tokens visual juga berpindah ke `engine/style.css`. |
| 4 — Visibility     | 4 | 5 | 5 | 5 | v0.4 lang-toggle visual eksplisit (pill `aria-pressed`); persistence di `localStorage["zen:lang"]` dapat diinspeksi. Listener error tetap `console.error`. |
| 5 — Reversibility  | 5 | 5 | 5 | 5 | i18n opt-in via `data-i18n` attribute. Brick yang tidak pakai = teks fallback `textContent` tetap muncul. Toggle bahasa reversibel by design. |
| **Total**          | **24/25** | **25/25** | **24.5/25** | **24.5/25** | Lulus threshold ≥20 di tiap versi. |

### Catatan v0.3 trade-off

- `Engine.events` dan `Engine.validateLevel` lulus tes "kalau dihapus, ada konsumen yang butuh menulisnya?" — replay (1), level-pack JSON (1), kemungkinan analytics (1).
- Brick yang tidak butuh event bus = abaikan saja. Emit tanpa listener = no-op.
- Hapus `Engine.events` + `validateLevel` = hapus ~80 baris di `engine.js`. Reversal jelas terbatas.

---

## Pertanyaan terbuka (terjawab di Optimizer)

1. **Kontrak `buildLevel/isWin/renderBoard` cukup untuk mekanika meta-buff?** → Cukup.
2. **`showResults()` overlay generik cukup untuk scoring 2-tier?** → Cukup, scoring tetap brick-spesifik.
3. **Satu `STORAGE_KEY` per brick benar untuk Optimizer yang baca state brick lain?** → Tidak butuh — Optimizer self-contained.
4. **Event handler interaksi perlu distandarisasi?** → Tidak. 4 brick = 4 model berbeda (drag, click-cycle, click-cycle, slot-fill). Biarkan brick bebas.
