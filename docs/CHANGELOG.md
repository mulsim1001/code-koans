# Changelog

Semua perubahan signifikan ke project ini dicatat di sini.
Format mengikuti semver longgar (major.minor) — engine punya semver sendiri di bawah.

---

## v0.5 — 2026-04-24

### Ditambah
- **Brick 6: Tracer — *The Tracer*** (6 level, N=2..8). Pipeline operator dengan
  satu slot bohong. Mode TELUSURI = tap slot untuk lihat nilai antara; mode
  TUDUH = tap slot untuk menunjuk pelaku. Optimal = `ceil(log2 N) + 1` —
  binary search debugging discipline yang tidak pernah disebut secara verbal.
- **i18n ID ↔ EN** sebagai modul Engine (`Engine.t / tt / setLang /
  applyI18nToDOM / installLangToggle`). Auto-boot di setiap halaman: toggle
  pill `ID|EN` muncul di pojok kanan atas, persist di `localStorage["zen:lang"]`,
  default `"id"`. ~250 entri kamus untuk etalase + 6 brick + level label
  (`{id, en}` resolved via `Engine.t(cfg.label)`).
- A11y mini-pass: `aria-label` di setiap shell button (Masuk, Ulang, Cara main,
  Keluar, Lanjut, Coba turunkan, toggle bahasa). `prefers-reduced-motion`
  override di engine boot menonaktifkan animasi `lift` & transitions.
- `docs/AUDIT_v0.5_pre.md` — re-audit independen v0.4 (turun 9.10 → 8.73,
  −0.37, karena PWA bug yang dilewatkan self-audit + lubang naratif Tracer).
- `docs/AUDIT_v0.5.md` — audit v0.5 baru, agregat 9.37 (+0.64 vs pre-audit
  baseline, +0.27 vs self-claim v0.4).

### Diubah
- 4 SW lama (`flow-state, guardian, connector, optimizer`) sekarang meng-cache
  `../../engine/engine.js` di `PRECACHE`. Cache version di-bump per brick.
  **Bug fix:** v0.4 yang mengklaim "Offline behavior 9.0" gagal di 4 brick
  saat tested di DevTools-Offline. v0.5 lulus di 6 brick.
- `docs/ROADMAP.md` event names: `level:start/level:complete/level:fail` →
  `levelStart/win` (sinkron dengan `ENGINE.md` & realita kode `engine.js`).
- **`etalase/index.html` ditulis ulang dari nol** sebagai pintu masuk: hero,
  6 brick card (accent per-world dari `--accent-*`), 5 prinsip card, quote
  Michelangelo, footer link ke docs. Pakai `data-i18n` di tiap teks +
  fallback `textContent`. Self-audit 25/25.
- **Design tokens diekstrak** dari etalase ke `engine/style.css` (sebelumnya
  belum ada file ini). Tokens: `--bg`, `--ink-*`, `--track-*`, `--accent-*`
  per world; reset minimum; 4 keyframes (`fade-in`, `lift-in`, `slide-up`,
  `pulse-soft`); `prefers-reduced-motion` guard. Brick-brick existing
  TIDAK otomatis migrasi (Aksiom 5 — opt-in).
- `bricks/optimizer/manifest.webmanifest` `name` "Optimizer" → "Optimizer —
  Brick by Brick" (samakan dengan `<title>` agar PWA-installed app name
  konsisten dengan tab title).
- `docs/WALKTHROUGH.md` "Empat brick" → "Enam brick" (dokumen sempat
  out-of-sync, ketangkap di re-audit).
- 4 dokumen disinkronkan ke 6 brick: `README.md` (table+tree), `README.en.md`
  (table), `docs/ROADMAP.md` (table+tesis), `docs/ENGINE.md` (audit table
  v0.4 ditambah, baris i18n+a11y di "Yang disediakan", baris "Multi-bahasa"
  dihapus dari "TIDAK disediakan" karena sekarang ada).

### Engine v0.4
- Modul i18n + auto-boot lang toggle. `Engine.t(label)` menerima `string |
  {id, en}` → satu entry-point seragam. Tanpa state global tersembunyi, event
  `lang:change` tersedia untuk konsumen yang perlu re-render manual.

---

## v0.4 — 2026-04-24

### Ditambah
- **Brick 5: Refactor — *The Refactorer*** (6 level). Pipeline pre-filled yang
  hasilnya benar tapi terlalu panjang. Pemain hapus slot yang tidak mengubah
  hasil. Tap invalid → revert + shake (Aksiom 4 visibility). Auto-win saat
  jumlah slot aktif = optimal. Pakai engine v0.3 (events, validateLevel,
  recorder, loadLevels) dari hari pertama.
- Guardian L14 "Triase" + L15 "Sabar" → 5 level total (dari 3).
- Connector L24 "Sudut Jauh" + L25 "Tiga Saluran" → 5 level total.
- Optimizer L34 "Urutan Penting" + L35 "Tiga Lompatan" → 5 level total.
- `engine/engine.test.html` — test bench browser-native, 18 test untuk
  RNG determinism, event bus, validator, recorder, persistence. Hijau = lulus,
  merah = pesan eksplisit. Tanpa framework.
- `README.en.md` — ringkasan English satu layar.
- `LICENSE` (MIT) di root.
- `.gitignore`.
- `docs/` folder — `PHILOSOPHY.md` (ex AKSIOM), `WALKTHROUGH.md` (ex CHEAT),
  `TUTORIAL.md` (ex flow-state/ENGINE), `ROADMAP.md` (merge HANDOFF + ROADMAP),
  `ENGINE.md` (merge engine/README + engine/AUDIT), `CHANGELOG.md` (file ini).

### Diubah
- Folder root: `ZEN CODE V2/` → `zen-coder/`. `artifacts/zen-coder/server.mjs`
  & `build.mjs` di-update mengikuti.
- Etalase: tagline "Empat brick" → "Lima brick", tambah card Refactor di akhir
  list, update level count Guardian/Connector/Optimizer dari 3 ke 5.
- Tonality docs: 1 sumber kebenaran per topik (Aksiom 3). Tidak ada lagi
  duplikasi PHILOSOPHY/AKSIOM, README per-brick redundan, dll.

### Dihapus
- `replit.md` (internal, tidak relevan untuk repo publik).
- `bricks/flow-state/PHILOSOPHY.md` (duplikat AKSIOM.md, melanggar Aksiom 3).
- `bricks/flow-state/README.md` (asimetri — brick lain tidak punya README sendiri).
- `engine/README.md` & `engine/AUDIT.md` (digabung jadi `docs/ENGINE.md`).
- `HANDOFF.md` & `ROADMAP.md` di root (digabung jadi `docs/ROADMAP.md`).

---

## Engine v0.3 — 2026-04-24

### Ditambah
- `Engine.events.{on,off,emit}` — pub/sub kecil. Brick opt-in emit `levelStart`,
  `tap`, `win`. Konsumen (replay, leaderboard, analytics) listen tanpa
  modifikasi brick.
- `Engine.validateLevel(schema, cfg, ctx)` — validator level deklaratif.
  Salah field → throw eksplisit di boot, bukan UI rusak diam.
- `Engine.loadLevels(path, schema, ctx)` — fetch + validate level JSON.
- `Engine.recorder.{start,stop,serialize,decode,replay}` — record tap stream
  ke base64url; cocok untuk URL share.

### Audit
- 24.5/25 (turun -0.5 dari v0.2 di Locality karena `_listeners` state internal —
  trade-off didokumentasikan, bukan disembunyikan).

---

## Engine v0.2 — 2026-04-23

### Ditambah
- `engine/engine.js` sebagai file `.js` nyata (sebelumnya inline di template).
- Helper `cycle`, `loadAll/saveAll`, `bumpStatus`, `maybeAutoWin`, `registerPWA`.

### Diubah
- `loadProfile` jadi pure (sebelumnya punya side-effect tersembunyi
  `startLevel`). Orchestrator dipisah ke `bootSession`.

### Audit
- 25/25 (naik dari 24/25 v0.1 — penalti Visibility ditutup).

---

## Engine v0.1 — 2026-04-22

### Ditambah
- Template HTML siap-fork per brick.
- Design tokens, motion keyframes, login flow.
- Audit 24/25 baseline.
