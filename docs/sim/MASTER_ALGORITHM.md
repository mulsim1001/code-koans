# Layer 3 — Master Algorithm: Memahami Project ini End-to-End

> **Untuk siapa dokumen ini ditulis:** pembaca yang ingin mempelajari
> code base ini bukan dengan menebak, tapi dengan **peta**. Anda akan
> tahu apa fungsi tiap file, bagaimana mereka saling memanggil, dan
> bagaimana satu klik di etalase berakhir sebagai animasi "win" di brick.
>
> **Cara membaca:**
> 1. Lihat **§1 Peta Lantai** untuk gambar besar.
> 2. Pakai **§2 Per-File Dictionary** sebagai kamus saat Anda buka
>    file dan tidak tahu maksudnya.
> 3. Baca **§3 Master Algorithm** sekali jalan untuk melihat bagaimana
>    semuanya saling terhubung.
> 4. **§4** menjelaskan algoritma inti tiap brick.
> 5. **§5** = cheat sheet "kalau saya ingin menambah brick ke-7".

---

## 1. Peta Lantai (Visual)

```
┌──────────────────────────────────────────────────────────────────────┐
│                           BROWSER (user)                              │
│                                                                      │
│   ┌────────────┐                                                     │
│   │  etalase   │ ← pintu masuk; render hero + 6 card + 5 prinsip     │
│   └─────┬──────┘                                                     │
│         │  klik card                                                 │
│         ▼                                                            │
│   ┌────────────┐  ┌────────────┐  ┌────────────┐                    │
│   │ Flow State │  │  Guardian  │  │ Connector  │   tiap brick =     │
│   │  (7 lvl)   │  │  (5 lvl)   │  │  (5 lvl)   │   PWA mandiri,     │
│   └─────┬──────┘  └─────┬──────┘  └─────┬──────┘   installable      │
│         │               │               │                            │
│   ┌────────────┐  ┌────────────┐  ┌────────────┐                    │
│   │ Optimizer  │  │  Refactor  │  │   Tracer   │                    │
│   │  (5 lvl)   │  │  (6 lvl)   │  │  (6 lvl)   │                    │
│   └─────┬──────┘  └─────┬──────┘  └─────┬──────┘                    │
│         │               │               │                            │
│         └───────┬───────┴───────┬───────┘                            │
│                 ▼               ▼                                    │
│         ┌──────────────────────────────┐                            │
│         │   engine/engine.js (v0.4)    │ ← shared helpers:          │
│         │  events · loadLevels · rng · │   1 modul, 6 brick pakai   │
│         │  recorder · i18n · validator │                            │
│         └──────────────────────────────┘                            │
│                                                                      │
│         ┌──────────────────────────────┐                            │
│         │   engine/style.css           │ ← design tokens:           │
│         │  --bg, --ink-*, --accent-*   │   warna, jarak, font       │
│         └──────────────────────────────┘                            │
└──────────────────────────────────────────────────────────────────────┘

      Service Worker per brick = cache file → bisa offline
      localStorage("zen:lang", "zen:flow:*", ...) = persist progres
```

**Yang penting diingat:**
- Tidak ada server. Semua jalan di browser.
- Tidak ada build step. File yang Anda lihat = file yang dieksekusi.
- Tidak ada framework. Hanya HTML + CSS + JS murni.

---

## 2. Per-File Dictionary

Total 49 file. Saya jelaskan tiap file dengan format konsisten:

> **`<path>`** — **(kategori)**
> *Tujuan dalam 1 kalimat.*
> Algoritma inti / struktur. Bagaimana terhubung dengan modul lain.

---

### 2.1 Engine (4 file — fondasi shared)

#### **`engine/engine.js`** — *(JavaScript module)*
*Satu file pusat berisi semua helper yang dipakai ≥ 2 brick.*

Bentuk: IIFE `(function (global) { ... })(window)` yang expose 1 global
saja: `window.Engine`. Tidak ada side-effect global lain. Berisi 7
modul (urutan deklarasi):

| Modul | Algoritma inti |
|---|---|
| `Engine.cycle(arr, current)` | `arr[(arr.indexOf(current) + 1) % arr.length]` — rotasi melingkar 1 baris. |
| `Engine.rng(seed)` | xorshift32 4 operasi: `s ^= s<<13; s ^= s>>>17; s ^= s<<5; return s/2³²`. Deterministik dari seed. |
| `Engine.loadAll/saveAll(key, data)` | Wrapper localStorage dengan `try/catch → {}` (defensive). |
| `Engine.bumpStatus($el)` | Re-trigger CSS animation: remove class → `void offsetWidth` (force reflow) → add class. |
| `Engine.events.on/off/emit` | Pub/sub minimal. `_listeners[name] = [fn, ...]`. emit pakai `slice()` agar listener boleh subscribe/unsubscribe selama emit. |
| `Engine.validateLevel(schema, cfg, ctx)` | Loop tiap `key` di schema; cek tipe (`"string"`, `"number"`, `"array"`, `"object"`, `"boolean"`, atau predikat fungsi); throw `Error` dengan `ctx.key` bila gagal. |
| `Engine.loadLevels(path, schema, ctx)` | `fetch(path) → json → forEach(validateLevel) → return Array`. Throw eksplisit pada HTTP error / non-array / validasi gagal. |
| `Engine.recorder` | Closure dengan `_buffer, _unsub`. `start(brick)` reset + subscribe ke event "tap" yang brick-nya match. `serialize()` = base64url JSON. `decode()` = inverse, gagal → `[]`. `replay(taps, fn, delay)` = `setTimeout(fn(tap), i * delay)`. |
| `Engine.lang / setLang / t / tt / applyI18nToDOM / installLangToggle` | i18n. Kamus `I18N = { id: {...}, en: {...} }` dengan ~250 entri. `setLang()` simpan ke `localStorage["zen:lang"]` + emit `"lang:change"` + apply ke DOM. `applyI18nToDOM($root)` baca `[data-i18n]` dan `[data-i18n-placeholder]` lalu replace text. `installLangToggle()` inject pill ID/EN di pojok kanan-atas. |

**Hubungan ke modul lain:** semua brick load file ini via `<script src="../../engine/engine.js">` (kecuali etalase yang load via `../engine/engine.js` karena beda kedalaman folder).

---

#### **`engine/style.css`** — *(CSS module)*
*Design tokens shared (Aksiom 3): warna, font, keyframes — tidak ada styling komponen.*

Struktur:
1. **`:root`** mendefinisikan tokens global:
   - `--bg: #0f0f10` (background gelap)
   - `--ink-100/70/40/20/10/05` (tinta putih bertingkat opacity)
   - `--track-w: 0.18em` & `--track-t: 0.4em` (letter-spacing)
   - `--accent-flow / guardian / connector / optimizer / refactor / tracer` (warna khas tiap world)
2. **Reset minimum**: `box-sizing: border-box`, `margin/padding: 0`, `tap-highlight-color: transparent`.
3. **Body default**: background, system font, weight 300, antialiased.
4. **4 keyframes**: `fade-in`, `pop`, `overlay-in`, `lift-in`.
5. **Reduced-motion guard**: `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }`.

**Catatan:** brick existing (v0.5) belum migrasi ke file ini — masih
inline tokens (Aksiom 5: opt-in). Yang sudah pakai: `etalase/index.html`.

---

#### **`engine/template.html`** — *(scaffolding)*
*Boilerplate untuk membuat brick baru dalam 6 langkah.*

Berisi tanda `@@ BRICK @@` (untuk diisi nama brick & content) dan
`@@ ENGINE @@` (untuk JANGAN disentuh kecuali update engine). Sudah
include: meta tags PWA, link manifest, link icon, `<style>` skeleton,
`<script src="../../engine/engine.js">`, panggilan `Engine.registerPWA("./sw.js")`.

**Cara pakai:** `cp engine/template.html bricks/<nama>/index.html` →
isi placeholder → tulis mekanika di section "GAME LOGIC" → siapkan 3
file pendamping (`manifest.webmanifest`, `sw.js`, `icon.svg`).

---

#### **`engine/engine.test.html`** — *(test bench)*
*18 unit test browser-native untuk Engine API. Buka di browser, lihat hasil.*

Tidak pakai test framework. Tiap test = `describe("...", function(){ ... })`
ditampilkan sebagai baris di halaman dengan ✓ atau ✗. Cover:
`cycle`, `rng`, `loadAll/saveAll`, `events.on/off/emit`, `validateLevel`
(happy path + 4 error path), `recorder.serialize/decode`,
`recorder.replay` timing.

---

### 2.2 Etalase (1 file — pintu masuk)

#### **`etalase/index.html`** — *(landing page)*
*Halaman pembuka. Hero + 6 brick card + 5 prinsip card + quote + footer.*

Struktur DOM:
```
<main>
  <header.hero>      ← eyebrow + h1 + 2 lede paragraf
  <section.bricks>   ← grid 6 card → href="../bricks/<nama>/"
  <section.principles> ← grid 5 card prinsip
  <blockquote.quote> ← Michelangelo
  <footer>           ← link ke 3 doc
</main>
<script src="../engine/engine.js">  ← otomatis pasang lang toggle
```

Tiap teks pakai `[data-i18n="key"]` dengan **fallback textContent ID**.
Kalau engine.js gagal load, halaman tetap terbaca dalam Bahasa Indonesia.

CSS pakai tokens dari `engine/style.css` lewat `<link rel="stylesheet">`,
ditambah CSS layout local di `<style>`. Card brick punya
`style="--accent: var(--accent-<world>);"` inline → border atas + hover
glow pakai warna khas brick.

**Algoritma rendering:** vanilla HTML, tidak ada JS render-time. Engine
hanya menambahkan toggle bahasa dan menerjemahkan teks bila bahasa
diubah dari "id" (default) ke "en".

---

### 2.3 6 Brick × 5 file = 30 file

Tiap brick punya struktur identik:
```
bricks/<brick>/
├── index.html          ← UI + game logic (600-863 baris)
├── levels.json         ← data N level (5-7 entri)
├── manifest.webmanifest ← PWA metadata
├── sw.js               ← service worker (cache file untuk offline)
└── icon.svg            ← icon PWA
```

Saya jelaskan **pola umum** + **algoritma khas tiap brick**.

---

#### Pola umum tiap `bricks/<brick>/index.html`

**Struktur file (urut dari atas):**

1. **HTML header comment** — judul brick + mekanika 3-5 kalimat +
   audit 5 aksiom apriori (skor 25/25 = self-claim).
2. **`<head>`** — meta PWA, theme-color `#0f0f10`, viewport `cover`,
   link icon SVG, link manifest, `<style>` inline (200-300 baris).
3. **`<style>`** — re-define tokens lokal (sengaja, Aksiom 5
   forkable), keyframes brick-spesifik, layout & komponen.
4. **`<body>`** — bersarang:
   - `#login-screen` — input nama → click "Masuk" → `bootSession()`.
   - `#game-screen` — header (nama level + skor), area mekanika
     brick, footer (tombol Ulang, Cara main, Keluar).
   - `#overlay` — modal pop-up untuk tutorial / hasil.
5. **`<script>`** — game logic, urut:
   - **State** → `let LEVELS = []; let player = null; let levelIdx = 0; let taps = 0;`
   - **Pure functions** (tidak menyentuh DOM): `apply()`, `isWin()`,
     `optimal()`.
   - **Render functions** (DOM-only): `render()`, `flash()`,
     `showOverlay()`.
   - **Event handlers**: `onTap()`, `onReset()`, `onNextLevel()`.
   - **Boot sequence**: `Engine.loadLevels("./levels.json", SCHEMA, "<brick>")`
     → `loadProfile()` → `bootSession()` → `Engine.registerPWA("./sw.js")`.
6. **`</script></body></html>`**

**Kontrak event yang diemit tiap brick (opsional):**
- `Engine.events.emit("levelStart", { brick, level })`
- `Engine.events.emit("tap", { brick, level, kind, ...detail })`
- `Engine.events.emit("win", { brick, level, taps, optimal })`

---

#### Algoritma khas per brick

**`bricks/flow-state/`** — *Sortir Cairan Antar Tabung* · 7 level
- State: `tubes: Tube[]`, tiap `Tube = { capacity, contents: Color[] }`.
- Mekanika: tap tube A → tap tube B. Pour top-color dari A ke B kalau
  (1) B tidak penuh, (2) B kosong atau top-color B == top-color A.
- Win: setiap tube isinya 1 warna saja (atau kosong).
- Optimal: pre-computed dan disimpan di `levels.json` per level.
- Algoritma pour:
  ```
  function pour(from, to):
    if from.empty or to.full: reject
    color = from.top
    if to.notEmpty and to.top != color: reject
    while from.top == color and to.notFull:
      to.push(from.pop())
    emit "tap", win-check, render
  ```

**`bricks/guardian/`** — *Filter Aliran Pipeline* · 5 level
- State: `queue: Item[]` (FIFO), `filter: { open: bool[] }`,
  `demand: Item[]` (urut).
- Mekanika: tap toggle pintu filter (`Engine.cycle(["open","closed"])`).
  Setiap N detik, queue.shift() → kalau filter open → masuk ke
  collected[].
- Win: collected sequence == demand sequence.
- Optimal: jumlah toggle minimum yang me-match demand. Disimpan di JSON.
- Catatan: `Engine.maybeAutoWin()` dipakai saat L12 (filter sudah
  pas dari awal — beri jeda 900ms agar pemain lihat puzzle dulu).

**`bricks/connector/`** — *Tarik Jalur Sumber → Tujuan* · 5 level
- State: `grid: Cell[][]`, `path: Cell[]`, `bends: number`.
- Mekanika: tap cell adjacent ke akhir path → extend path. Kalau
  arah berubah (90°), `bends++`.
- Win: path mencapai cell tujuan.
- Optimal: `manhattan(source, sink) + minimum_bends_required`.
  Pre-computed.
- Algoritma tap:
  ```
  function tap(cell):
    if not adjacent(cell, path.last): reject
    if cell in path: reject (no self-cross)
    if direction(path.last, cell) != direction(path.prev, path.last):
      bends++
    path.push(cell)
    if cell == sink: win
  ```

**`bricks/optimizer/`** — *Susun Operator → Target* · 5 level
- State: `slots: Op[]` (panjang N), `palette: Op[]`, `start: number`,
  `target: number`.
- Mekanika: tap slot → cycle ke operator berikutnya di palette
  (`Engine.cycle(palette, slots[i])`).
- Win: `apply(slots, start) == target`.
- Optimal: `min(slot_count) untuk capai target`. Pre-computed.
- Algoritma apply:
  ```
  function apply(ops, x):
    for op in ops:
      x = op.fn(x)         // contoh: {fn: v => v + 3, label: "+3"}
    return x
  ```

**`bricks/refactor/`** — *Hapus Slot Redundan* · 6 level
- State: `slots: { op, active: bool }[]`, `start, target`.
- Awal: semua `active = true`, `apply(slots, start) == target` (sengaja).
- Mekanika: tap slot aktif → tentatif `active = false` → `apply()` →
  kalau == target, terima (slot meredup); kalau ≠ target, tolak (shake,
  active kembali true).
- Win: jumlah slot aktif == `optimal` (disimpan di JSON).
- Algoritma:
  ```
  function tap(i):
    slots[i].active = false
    if apply(slots.filter(active)) == target:
      // valid hapus
      if active.count == optimal: win
    else:
      slots[i].active = true   // rollback
      flash("shake")
  ```

**`bricks/tracer/`** — *Pipeline dengan Slot Bohong* · 6 level
- State: `slots: { op, lying: bool }[]`, `start, expected`. Salah satu
  slot punya `lying = true` → `realFn ≠ labelFn`.
- Mode TELUSURI: tap slot i → reveal `realAt(i)` (nilai aktual setelah
  slot i berdasarkan realFn).
- Mode TUDUH: tap slot i → klaim "ini yang bohong". Kalau `slots[i].lying
  == true` → win. Kalau salah → shake, lanjut.
- Optimal: `ceil(log2(N)) + 1` (binary search bisect).
- Algoritma realAt:
  ```
  function realAt(i):
    x = start
    for j in 0..i:
      x = slots[j].realFn(x)   // pakai fungsi sebenarnya, bukan label
    return x
  function expectedAt(i):
    x = start
    for j in 0..i:
      x = slots[j].labelFn(x)  // pakai apa yang TERTULIS di slot
    return x
  // Kalau realAt(i) == expectedAt(i) → slot 0..i tidak bohong
  // Kalau ≠ → bohong di 0..i (binary search ke kiri)
  ```

---

#### `levels.json` per brick

Format: `Array<LevelConfig>`. Field standar: `id, name`. Plus
field khas brick (mis. `tubes` di flow-state, `palette` di optimizer,
`slots` di tracer). Validasi via `Engine.validateLevel(SCHEMA, cfg)`
saat `Engine.loadLevels()`.

ID range tidak overlap antar brick (namespace planning):
- flow-state: 1–7
- guardian: 11–15
- connector: 21–25
- optimizer: 31–35
- refactor: 41–46
- tracer: 51–56

---

#### `manifest.webmanifest` per brick

PWA metadata: `name`, `short_name`, `description`, `start_url: "./index.html"`,
`scope: "./"`, `display: "standalone"`, `background_color: "#0f0f10"`,
`theme_color: "#0f0f10"`, `icons: [{ src: "./icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]`.

---

#### `sw.js` per brick

Service worker dengan strategi:
- **install**: precache file daftar (`./`, `./index.html`, `./levels.json`,
  `./manifest.webmanifest`, `./icon.svg`, `../../engine/engine.js`) →
  `caches.open(CACHE).then(c => c.addAll(PRECACHE))`.
- **activate**: hapus cache lama dengan nama beda dari `CACHE`.
- **fetch**: cache-first untuk file di scope brick + engine.js. Network
  pass-through untuk lainnya.

`CACHE = "<brick>-vN"` di-bump tiap kali precache list berubah (biar
old cache di-purge di `activate`).

---

#### `icon.svg` per brick

SVG 1 file, viewBox 512×512, design unik per brick (warna sesuai
`--accent-<brick>`). Mask-friendly (tidak ada konten di pinggir).

---

### 2.4 Docs (9 file — knowledge base)

#### **`README.md`** — *(entrypoint Bahasa Indonesia)*
Tagline + struktur folder + tabel 6 brick + filosofi singkat + cara
jalankan + lisensi.

#### **`README.en.md`** — *(entrypoint English, 1 layar)*
Versi ringkas English. Tabel brick + lisensi + link ke README.md.

#### **`docs/PHILOSOPHY.md`** — *(5 Aksiom lengkap)*
Tiap aksiom punya 6 bagian: Inti · Analogi visual · Tes praktis · Lulus
vs Gagal (tabel) · Anti-pattern · Hubungan dengan aksiom lain. Diakhiri
peta dependensi antar aksiom.

#### **`docs/ROADMAP.md`** — *(peta hidup)*
Tesis project + peta 6 brick (status) + roadmap engine v0.1→v0.5.

#### **`docs/ENGINE.md`** — *(API + audit engine)*
Daftar Yang Disediakan vs Yang TIDAK Disediakan engine. Audit table
v0.1→v0.4 dengan skor per aksiom.

#### **`docs/TUTORIAL.md`** — *(cara menambah brick baru)*
Walkthrough 6 langkah dari `cp template.html` sampai PR-ready.

#### **`docs/WALKTHROUGH.md`** — *(solusi tiap level — spoiler)*
Bukan kunci jawaban, tapi heuristik. Pola berpikir per brick + langkah
optimal level demi level.

#### **`docs/CHANGELOG.md`** — *(riwayat versi)*
Format Added/Changed/Removed per versi. Engine versi kecil dilampirkan
di entri project (v0.5 berisi engine v0.4).

#### **`docs/AUDIT_v0.4.md`, `docs/AUDIT_v0.5_pre.md`, `docs/AUDIT_v0.5.md`**
Panel reviewer (6 persona) untuk tiap rilis. Pre-audit = independen
sebelum rilis berikut, post-audit = setelah perbaikan.

---

### 2.5 Aset Root (3 file)

#### **`favicon.svg`** — Icon shared untuk etalase + brick.
#### **`opengraph.jpg`** — OG image saat repo di-share di sosial.
#### **`LICENSE`** — MIT, 1 file standar.

---

## 3. Master Algorithm — Alur End-to-End

Saya tunjukkan **satu sesi pemain lengkap**, dari klik link sampai
service worker cache. Semua nomor langkah merujuk ke modul/file di §2.

```
LANGKAH                                   FILE/MODUL YANG TERLIBAT
────────────────────────────────────────────────────────────────────────
1.  User buka https://.../etalase/         etalase/index.html
2.  Browser parse <head>:                  etalase/index.html
    - Load engine/style.css                engine/style.css
    - Set theme-color, meta PWA
3.  Browser render <body>:                 etalase/index.html
    - Hero, 6 card brick, 5 card prinsip
    - Tiap teks pakai data-i18n (fallback ID terbaca duluan)
4.  Browser eksekusi <script src=../engine/engine.js>:
    - IIFE jalan, expose window.Engine    engine/engine.js
    - Engine boot otomatis:               engine.js (bottom)
       a. Engine.lang = localStorage["zen:lang"] || "id"
       b. Engine.installLangToggle()  ← inject pill ID/EN
       c. Engine.applyI18nToDOM(document.body)
          ↑ scan [data-i18n] → I18N[lang][key] → replace
       d. Inject <style> reduced-motion override
       e. Engine.events.emit("ready", {})
5.  User klik card "Tracer"                <a href="../bricks/tracer/">
6.  Browser navigate ke bricks/tracer/    bricks/tracer/index.html
7.  Browser parse <head>:                  bricks/tracer/index.html
    - Link manifest, icon, theme-color
    - <style> inline (tokens + layout)
8.  Browser render #login-screen           bricks/tracer/index.html
9.  Browser eksekusi <script>:             bricks/tracer/index.html
    a. Define state: LEVELS=[], player=null, levelIdx=0, taps=0
    b. Define pure: apply(), realAt(), expectedAt(), isWin()
    c. Define render: renderSlots(), flash(), showOverlay()
    d. Define handler: onTap(), onReset()
    e. Engine.loadLevels("./levels.json", SCHEMA, "tracer")
        → fetch ./levels.json
        → JSON parse → forEach validateLevel(schema, cfg, "tracer[i]")
        → resolve dengan Array<LevelConfig>
    f. .then(levels => { LEVELS = levels; loadProfile(); })
    g. Engine.registerPWA("./sw.js")
        → addEventListener("load", () => navigator.SW.register("./sw.js"))
10. SW pertama kali install (background):  bricks/tracer/sw.js
    - Event "install": caches.open("tracer-v1").addAll(PRECACHE)
    - PRECACHE: ["./", "./index.html", "./levels.json",
                 "./manifest.webmanifest", "./icon.svg",
                 "../../engine/engine.js"]
    - Event "activate": delete caches that don't match "tracer-v1"
11. User isi nama "saya" + tap "Masuk"
12. onLogin() handler:                     bricks/tracer/index.html
    - player = "saya"
    - Engine.saveAll("zen:tracer", { player, ... })
    - Hide #login-screen, show #game-screen
    - bootSession()
13. bootSession():                         bricks/tracer/index.html
    - levelIdx = 0
    - Engine.events.emit("levelStart", { brick: "tracer", level: 1 })
        → Engine.recorder (kalau active) push ke buffer
    - render(LEVELS[0])
14. User tap slot ke-2 di mode TELUSURI    DOM event
15. onTap(slotIdx):                        bricks/tracer/index.html
    - taps++
    - actual = realAt(slotIdx)
    - expected = expectedAt(slotIdx)
    - reveal actual + expected di slot
    - Engine.events.emit("tap", { brick: "tracer", level: 1,
                                   kind: "trace", slot: slotIdx })
    - Engine.bumpStatus($score)  ← animasi pop
16. (loop tap sampai user yakin slot mana yang bohong)
17. User switch ke mode TUDUH, tap slot bohong
18. onAccuse(slotIdx):                     bricks/tracer/index.html
    - if slots[slotIdx].lying == true:
        - WIN!
        - Engine.events.emit("win", { brick: "tracer", level: 1,
                                       taps, optimal: ceil(log2(N))+1 })
        - showOverlay("win", { score: optimal/taps * 100% })
      else:
        - flash("shake"), continue
19. User tap "Lanjut" di overlay
20. onNextLevel():                         bricks/tracer/index.html
    - levelIdx++
    - if levelIdx >= LEVELS.length: showOverlay("done")
    - else: bootSession()  ← loop ke step 13
21. (sementara itu di background)
    - Service worker masih hidup
    - Kalau user offline lalu reload, SW serve dari cache
    - Lang toggle: kalau user klik "EN":
        Engine.setLang("en")
          - localStorage.setItem("zen:lang", "en")
          - document.documentElement.lang = "en"
          - applyI18nToDOM(document.body)
          - Engine.events.emit("lang:change", { from: "id", to: "en" })
```

### Catatan flow paralel

- **Service worker** install asynchronous; user bisa main sebelum SW
  selesai. Kunjungan kedua = cache aktif = offline-ready.
- **Event bus** memungkinkan adapter (replay, leaderboard) subscribe
  tanpa mengubah brick. Brick hanya emit, tidak peduli siapa yang
  dengar.
- **i18n** lazy: kamus dimuat saat engine.js eksekusi. Toggle bahasa
  re-render in-place tanpa reload halaman.

---

## 4. Algoritma Inti per Brick (ringkas)

Saya rangkum ulang algoritma 6 brick dalam pseudocode minimum.

### Flow State — pour
```
pour(from, to):
  if from.empty or to.full: return reject
  color = from.top
  if to.nonempty and to.top != color: return reject
  while from.top == color and to.notFull:
    to.push(from.pop())
  taps++; emit("tap"); checkWin()
```
Win: ∀ tube ∈ tubes: tube.empty ∨ uniform(tube)

### Guardian — filter rotation
```
toggle(filter):
  filter.state = cycle(["open","closed"], filter.state)
  taps++; emit("tap")

tick():  // every TICK_MS
  if queue.nonempty and filter.state == "open":
    collected.push(queue.shift())
  checkWin()
```
Win: collected == demand (sekuens identik)

### Connector — path extension
```
tap(cell):
  if not adjacent(cell, path.last): return reject
  if cell ∈ path: return reject
  if direction(path[-2], path[-1]) != direction(path[-1], cell):
    bends++
  path.push(cell)
  taps++
  if cell == sink: win
```
Optimal: manhattan(source, sink) + minBends

### Optimizer — operator slots
```
tap(slotIdx):
  slots[slotIdx] = cycle(palette, slots[slotIdx])
  taps++
  if apply(slots, start) == target: win

apply(ops, x):
  for op in ops: x = op.fn(x)
  return x
```
Optimal: min jumlah slot supaya ada kombinasi yang capai target

### Refactor — slot pruning
```
tap(slotIdx):
  slots[slotIdx].active = false
  if apply(slots.filter(active), start) == target:
    accept; taps++
    if active.count == optimal: win
  else:
    slots[slotIdx].active = true  // rollback
    flash("shake")
```
Optimal: jumlah slot minimum yang masih hasilkan target

### Tracer — bisect
```
trace(slotIdx):
  reveal[slotIdx] = realAt(slotIdx)
  taps_trace++
  // user bandingkan reveal dengan expectedAt(slotIdx) sendiri

accuse(slotIdx):
  taps_accuse++
  if slots[slotIdx].lying: win
  else: flash("shake")

realAt(i):     for j in 0..i: x = slots[j].realFn(x); return x
expectedAt(i): for j in 0..i: x = slots[j].labelFn(x); return x
```
Optimal: ceil(log₂(N)) trace + 1 accuse (binary search bisect)

---

## 5. Cheat Sheet — Menambah Brick ke-7

Misal Anda ingin membuat brick "**Cache**" yang mengajarkan invalidasi.

```
LANGKAH                                COMMAND / FILE
────────────────────────────────────────────────────────────────
1. Pilih nama folder & world           "cache" → "The Cacher"
2. Buat folder                         mkdir bricks/cache
3. Salin template                      cp engine/template.html
                                          bricks/cache/index.html
4. Buat 4 file PWA pendamping:
   a. levels.json                      [{ "id": 61, "name": "Stale 1", ... }]
   b. manifest.webmanifest              sesuai pola brick lain
   c. sw.js                             salin dari brick lain, ganti CACHE name
   d. icon.svg                          desain SVG 512×512
5. Edit index.html:
   - Ganti @@ BRICK @@ dengan judul, deskripsi, mekanika
   - Tulis state, pure functions, render functions, handlers
   - Panggil Engine.loadLevels(...) saat boot
   - Panggil Engine.registerPWA("./sw.js")
6. Tambahkan card di etalase/index.html:
   - <a class="card" href="../bricks/cache/" style="--accent: #...;">
   - Pakai data-i18n="etalase.brick.cache.desc"
7. Tambahkan i18n keys di engine/engine.js (id + en):
   - "etalase.brick.cache.desc": "..."
   - "etalase.brick.world.cache": "The Cacher"
   - Plus level labels kalau perlu
8. Tambahkan token warna di engine/style.css:
   - --accent-cache: #<hex>;
9. Update docs:
   - README.md & README.en.md (tabel brick)
   - docs/ROADMAP.md (peta brick)
   - docs/CHANGELOG.md (entri rilis baru)
   - docs/WALKTHROUGH.md (solusi)
10. Audit 5 Aksiom (apriori) di header file index.html
11. Test:
    - Buka bricks/cache/ di browser
    - Mainkan 1 level sampai win
    - Test offline (DevTools → Application → Offline)
    - Test toggle bahasa
    - Test reduced-motion (System Preferences → Reduce motion)
12. Commit:
    git add bricks/cache/ engine/engine.js engine/style.css \
            etalase/index.html README*.md docs/*.md
    git commit -m "feat(brick): add cache (world 7 — The Cacher)"
```

**Estimasi waktu untuk dev berpengalaman:** 4–8 jam, dipotong:
- 1 jam: desain mekanika + level
- 2-3 jam: tulis code + style
- 1 jam: levels.json + tuning optimal
- 1 jam: PWA wiring + offline test
- 1-2 jam: dokumentasi + audit

---

## Penutup

Project ini dirancang agar **bisa dipahami satu otak**. Tidak ada
modul magis, tidak ada framework yang menyembunyikan flow. Setiap
keputusan di kode bisa di-trace ke 1 dari 5 aksiom (lihat komentar
inline di `engine.js`).

**Kalau Anda ingin belajar dari project ini, urutan yang saya
sarankan:**

1. Baca `engine.js` dari atas ke bawah (1 jam) — Anda akan melihat
   bagaimana 250 baris JS murni bisa menjadi fondasi untuk 6 game.
2. Baca 1 brick lengkap (`bricks/tracer/index.html`, ±60 menit) — untuk
   melihat bagaimana brick mengonsumsi engine.
3. Ikuti §5 cheat sheet, buat brick ke-7 sederhana (4 jam) — Anda akan
   menemukan sendiri kelebihan & batasan engine.
4. Baca `docs/PHILOSOPHY.md` (30 menit) — sekarang aksiom akan terbaca
   sebagai *kesimpulan dari pengalaman membangun*, bukan teori.

Selamat menjelajah.
