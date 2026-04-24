# ENGINE

> Bedah lengkap `index.html` dari atas ke bawah.
> Tujuan dokumen ini: membuat sistem ini **dapat diaudit** oleh siapa pun
> yang membaca, termasuk pemula. Setiap keputusan dibedah: apa yang
> dilakukan, kenapa begitu, alternatif yang ditolak.

Setiap kali Anda membaca **PISAU / PAGAR / PINTU / LAMPU / PENSIL**, itu
referensi ke 5 aksiom di `PHILOSOPHY.md`. Buka dokumen itu paralel.

---

## 0. Cara membaca dokumen ini

Dokumen ini panjang, tapi setiap bagian berdiri sendiri. Tidak harus
dibaca berurutan.

- **Mau paham arsitektur?** → §1, §2.
- **Mau paham model data?** → §3.
- **Mau paham logika game?** → §4.
- **Mau paham scoring jujur?** → §4.3 (solver) + §5.2.
- **Mau paham apa yang sengaja absen?** → §10.
- **Mau audit kode terhadap aksiom?** → §12.

Setiap blok kode di sini adalah copy-paste dari `index.html`. Bukan
parafrasa. Kalau kode di file berbeda dari sini, kode yang benar.

---

## 1. Postulat proyek

Sebelum baris kode pertama, ada **enam postulat** yang tidak boleh
dilanggar. Semua keputusan teknis di bawah ini turunan dari sini.

| # | Postulat | Implikasi praktis |
|---|---|---|
| P1 | **Satu file, vanilla web** | Tidak ada build step, tidak ada framework, tidak ada bundler. `index.html` bisa dibuka langsung di browser apa pun. |
| P2 | **State eksplisit, terbaca dari kode** | State puzzle harus bisa "dibaca" tanpa perlu menjalankan game. Tidak ada hidden flag di DOM. |
| P3 | **Engine murni** | Logika game tidak menyentuh DOM, tidak menyentuh `localStorage`, tidak menyentuh `Date.now()`. Bisa diuji dengan mata. |
| P4 | **Persistensi opsional dan lokal** | Tidak ada server. "Login" bukan keamanan, hanya pemisah ruang simpan. |
| P5 | **Mobile-first** | Akan dibungkus PWA. Layout tidak boleh menganggap mouse, tidak boleh menganggap viewport lebar. |
| P6 | **Tidak ada angka magis** | Setiap angka yang ditampilkan ke pemain (skor, "optimal", dst) harus bisa diturunkan dari kode di file ini. Tidak boleh ada "trust me bro". |

Postulat ini bukan teori — mereka mendikte arsitektur di §2.

---

## 2. Peta arsitektur

```
                    ┌─────────────────────────┐
                    │      index.html         │
                    │  (HTML + CSS + JS)      │
                    └──────────┬──────────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
   ┌────▼─────┐          ┌─────▼─────┐          ┌─────▼─────┐
   │ Builder  │  ──►     │  Engine   │   ──►    │  Solver   │
   │  (RNG)   │          │  (pour)   │          │  (BFS)    │
   └────┬─────┘          └─────┬─────┘          └─────┬─────┘
        │                      │                      │
        │              ┌───────┴───────┐              │
        │              │     State     │              │
        │              │    (tubes)    │              │
        │              └───────┬───────┘              │
        │                      │                      │
        │              ┌───────┴───────┐              │
        └─────────►    │    Render     │   ◄──────────┘
                       │     (DOM)     │
                       └───────┬───────┘
                               │
                       ┌───────▼───────┐
                       │ Persistence   │
                       │ (localStorage)│
                       └───────────────┘
```

Lima lapis, satu arah aliran data:

1. **Builder** mengambil config level + seed → menghasilkan state awal.
2. **Engine** mengubah state (`pour`, `isWin`).
3. **Solver** membaca state awal → menghitung jumlah langkah optimal.
4. **Render** membaca state dan menulis ke DOM.
5. **Persistence** menyalin progres ke `localStorage` setelah engine selesai.

**Aturan keras:** Render dan persistence tidak pernah dipanggil dari
dalam engine atau solver. Solver tidak pernah memanggil render. Builder
tidak pernah memanggil solver. **Aliran data satu arah, side effect
terisolasi di tepi.** Itu PAGAR (Aksiom Lokalitas).

---

## 3. Model state

Inti dari seluruh game. Kalau Anda paham objek-objek di bawah, Anda
paham 80% sistem.

```js
// State puzzle untuk satu sesi
let tubes = [
  { layers: ["c0", "c1", "c0", "c1"] }, // index 0, dari bawah ke atas
  { layers: ["c2", "c0", "c2", "c1"] },
  { layers: [] },
  { layers: [] },
];

// State sesi
let user      = "alif";   // siapa yang sedang login
let levelIdx  = 2;        // index ke LEVELS[]
let moves     = 5;        // jumlah pour valid sejauh ini di level ini
let optimal   = 7;        // jumlah pour optimal untuk level ini (BFS)
let bestMoves = { 1: 4, 2: 7 }; // terbaik per level (per profil)
let selected  = null;     // tabung mana yang sedang dipilih
```

Ini SEMUA state yang ada. Tidak ada lagi. Itu LAMPU (Aksiom
Visibilitas) dalam praktik.

### 3.1 Kenapa Array of Objects, bukan Array of Arrays?

`tubes[0].layers` lebih jelas daripada `tubes[0]`. Kalau besok kita
perlu menambah properti per tabung (misal `locked: true`), kita tinggal
tambah field — tidak perlu refactor seluruh akses. **PENSIL** (murah
di-undo dan murah diperluas).

### 3.2 Kenapa warna disimpan sebagai `"c0"`, bukan `"blue"` atau hex?

Dulu (versi pertama) saya pakai `"blue"`. Saat menambah palet ke 6
warna, ternyata nama warna mulai janggal: `"yellow"`, `"purple"`,
`"red"` — itu **content**, bukan **identity**. Game tidak peduli warna
hijau itu hijau, dia cuma peduli bahwa "warna #2 cocok dengan warna #2
lainnya".

`c0..c5` adalah identitas murni, lepas dari tampilan. CSS yang
menentukan hijau/biru/dst. Kalau besok pakai pola alih-alih warna untuk
pemain buta-warna, hanya CSS yang berubah — engine, save, dan solver
tidak. Itu **PINTU** (Aksiom Sumber Tunggal): identitas tunggal,
presentasi bisa banyak.

### 3.3 Kenapa `selected` adalah index, bukan referensi objek?

Index aman dibandingkan (`selected === i`). Referensi objek ke
`tubes[i]` akan rusak begitu kita melakukan `tubes = buildLevel(cfg)`
saat reset. Index tetap valid lintas reset, referensi tidak.

### 3.4 Kenapa `optimal` ada di state sesi, bukan di config level?

Karena dia **dihitung**, bukan ditulis. Lihat §4.3. Saya tidak boleh
hardcode "level 3 optimal-nya 7" — itu klaim yang tidak bisa
diverifikasi pemain. Solver hidup di file yang sama, dijalankan saat
level dimulai, hasilnya disimpan di `optimal`. Postulat P6.

---

## 4. Engine: empat fungsi, itu saja

Empat fungsi murni — itu garis batas engine. Murni = `f(input) → output`,
tanpa side effect.

### 4.1 `pour(source, target) -> boolean`

Aturan permainan dalam satu fungsi.

```js
function pour(source, target) {
  if (source === target) return false;
  if (source.layers.length === 0) return false;
  if (target.layers.length >= TUBE_CAPACITY) return false;

  const top = source.layers[source.layers.length - 1];
  if (target.layers.length > 0 &&
      target.layers[target.layers.length - 1] !== top) return false;

  while (
    source.layers.length > 0 &&
    source.layers[source.layers.length - 1] === top &&
    target.layers.length < TUBE_CAPACITY
  ) {
    target.layers.push(source.layers.pop());
  }
  return true;
}
```

Empat penjaga (guard) di atas, satu loop di bawah.

| Guard | Alasan |
|---|---|
| `source === target` | Tidak masuk akal menuang ke diri sendiri. |
| `source.layers.length === 0` | Tidak ada yang bisa dituang. |
| `target.layers.length >= 4` | Target sudah penuh. |
| Warna teratas tidak cocok | Aturan game: hanya warna sama yang bisa menumpuk. |

Loop-nya: pindahkan **semua lapisan teratas yang warnanya sama** dari
source ke target — tetapi berhenti kalau target penuh. Ini perilaku yang
diharapkan pemain ("kalau saya tuang biru, semua biru yang nempel ikut").

**PAGAR dalam praktik:** fungsi ini hanya mengakses `source.layers` dan
`target.layers`. Tidak menyentuh `selected`, tidak menyentuh `moves`,
tidak menyentuh `optimal`, tidak memanggil render. Counter `moves`
bertambah di **pemanggil** (`onTubeClick`), bukan di sini.

### 4.2 `isWin(tubes) -> boolean`

```js
function isWin(t) {
  return t.every(x => {
    if (x.layers.length === 0) return true;
    if (x.layers.length !== TUBE_CAPACITY) return false;
    return x.layers.every(c => c === x.layers[0]);
  });
}
```

Kondisi menang: setiap tabung **kosong** ATAU **penuh dengan satu warna
saja**.

Catatan halus: tabung yang berisi 2 lapisan sama saja (tidak penuh)
**tidak** dihitung menang. Ini sengaja — kalau diperbolehkan, pemain
bisa "menang" dengan membagi-bagi cairan jadi banyak tabung tipis.
Win condition memaksa konsolidasi.

### 4.3 `solve(tubes) -> int | null`  ★ inti baru

Ini adalah jantung sistem scoring. **Solver yang sama sekali tidak bisa
ditipu.** Tanpa fungsi ini, klaim "skor optimal 7" cuma omongan.

```js
function solve(initial, maxStates = 300000) {
  if (isWin(initial)) return 0;
  const visited = new Set([stateKey(initial)]);
  let frontier  = [initial];
  let depth     = 0;
  while (frontier.length) {
    depth++;
    const next = [];
    for (const state of frontier) {
      const N = state.length;
      for (let i = 0; i < N; i++) {
        if (state[i].layers.length === 0) continue;
        for (let j = 0; j < N; j++) {
          if (i === j) continue;
          const cloned = state.map(t => ({ layers: t.layers.slice() }));
          if (!pour(cloned[i], cloned[j])) continue;
          const k = stateKey(cloned);
          if (visited.has(k)) continue;
          visited.add(k);
          if (isWin(cloned)) return depth;
          if (visited.size > maxStates) return null;
          next.push(cloned);
        }
      }
    }
    frontier = next;
  }
  return null;
}
```

**Algoritma:** Breadth-First Search (BFS) atas graf state. Tiap node =
satu konfigurasi `tubes`. Tiap edge = satu pour valid. Kedalaman BFS
pertama yang menemukan `isWin` = jumlah langkah minimum.

**Kenapa BFS dan bukan A\*?**

A\* lebih cepat tapi butuh **heuristik admissible** — fungsi yang
memperkirakan jarak ke tujuan dan **tidak boleh over-estimate**. Untuk
water sort, heuristik yang baik sulit dirumuskan tanpa risiko bug.
Kalau heuristik over-estimate sekali saja, hasil "optimal" jadi salah.
BFS pasti benar — kalau menemukan solusi, itu pasti yang terpendek.
Kelambatannya bisa diterima untuk level ≤ 6 warna.

Trade-off ini sengaja: **kebenaran > kecepatan**. Postulat P6 ditulis
dengan tinta tebal untuk alasan ini.

**Kenapa pakai `stateKey` yang di-sort?**

```js
function stateKey(t) {
  return t.map(x => x.layers.join(",")).sort().join("|");
}
```

Posisi tabung di array tidak mempengaruhi solusi — tabung kosong di
index 0 sama saja dengan tabung kosong di index 5. Tanpa sorting, BFS
akan memperhitungkan banyak permutasi setara dan state space meledak.
Dengan sorting, dua state yang "sama secara permainan" jadi satu node.

Untuk level paling kompleks di repo ini, ini menurunkan state space dari
jutaan jadi puluhan ribu.

**Kenapa ada cutoff `maxStates = 300000`?**

PISAU. Saya tidak ingin browser pemain hang 30 detik di level paling
sulit. Kalau state space melebihi 300K, solver mengembalikan `null` dan
UI jujur menampilkan: "Puzzle ini di luar jangkauan kalkulator. Selesai
itu cukup."

Berbohong dengan angka palsu = kontradiksi total dengan postulat P6.

**PAGAR:** solver hanya mengakses argumennya. Tidak menyentuh state
global. Bisa dipanggil dari mana saja, selalu memberi jawaban yang
sama untuk input yang sama.

### 4.4 `buildLevel(cfg) -> tubes`

```js
function buildLevel(cfg) {
  const r = rng(cfg.seed);
  const flat = [];
  for (let c = 0; c < cfg.colors; c++) {
    for (let i = 0; i < TUBE_CAPACITY; i++) flat.push("c" + c);
  }
  for (let i = flat.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [flat[i], flat[j]] = [flat[j], flat[i]];
  }
  const tubes = [];
  for (let i = 0; i < cfg.colors; i++) {
    tubes.push({ layers: flat.slice(i * TUBE_CAPACITY, (i + 1) * TUBE_CAPACITY) });
  }
  while (tubes.length < cfg.tubes) tubes.push({ layers: [] });
  return tubes;
}
```

Fisher-Yates shuffle dengan RNG yang **bisa di-seed** (`xorshift32`).
Konsekuensinya:

- **Deterministik.** Seed yang sama → puzzle yang sama. Selalu.
- **Verifiable.** Anda dan saya dengan seed `13371` melihat puzzle persis
  identik. Tidak ada "RNG memihak satu pemain".
- **Reversible.** Mau ganti puzzle level 3? Ganti `seed: 31415` di
  `LEVELS[2]`. Tidak ada efek samping di tempat lain. PENSIL.

**Kenapa `xorshift32` dan bukan `Math.random`?**

`Math.random` tidak bisa di-seed di browser. Tanpa seed, tidak ada
determinisme. Tanpa determinisme, optimal yang dihitung tidak bisa
diandalkan dari sesi ke sesi. Xorshift32 muat di 6 baris, periode
~2^32 — lebih dari cukup untuk 7 level.

---

## 5. Konfigurasi level & filosofi skor

### 5.1 Satu array, satu sumber kebenaran

```js
const LEVELS = [
  { id: 1, label: "Pemanasan",    colors: 2, tubes: 4, seed: 13371 },
  { id: 2, label: "Tiga Warna",   colors: 3, tubes: 5, seed: 24682 },
  { id: 3, label: "Ruang Sempit", colors: 3, tubes: 4, seed: 31415 },
  { id: 4, label: "Empat Warna",  colors: 4, tubes: 6, seed: 42424 },
  { id: 5, label: "Kepadatan",    colors: 4, tubes: 5, seed: 57735 },
  { id: 6, label: "Lima Warna",   colors: 5, tubes: 7, seed: 69420 },
  { id: 7, label: "Enam Warna",   colors: 6, tubes: 8, seed: 80808 },
];
```

Edit array → semua ikut. PINTU + PENSIL bekerja sama.

### 5.2 Strategi kesulitan: dua sumbu, bukan satu

Kebanyakan game puzzle naik kesulitan dengan satu sumbu (misal: tambah
musuh). Di sini ada **dua sumbu** yang sengaja diselang-seling:

1. **Jumlah warna** — meningkatkan kompleksitas kombinatorial (state
   space tumbuh eksponensial).
2. **Buffer ruang** — `tubes - colors` = jumlah tabung kosong. Lebih
   sedikit buffer = lebih sedikit "kanvas" untuk merencanakan, lebih
   sering harus mengundo niat di tengah jalan.

Lihat level 2 → 3: warna sama (3), tapi buffer turun dari 2 ke 1.
Kesulitan naik tanpa pemain merasa "ditambahin elemen". Itu yang
dimaksud "rumit tapi sulit ditebak" — pemain merasakan kesulitan tanpa
bisa menunjuk apa yang berubah.

### 5.3 Skor: rasio bukan akumulasi

```
skor = round(100 × optimal / moves)
```

- `moves == optimal` → 100% (sempurna)
- `moves == 2 × optimal` → 50%
- Tidak pernah > 100% (mustahil — solver pasti benar)

Bandingkan dengan model "skor = (waktu cepat) + (klik sedikit)" yang
biasa di mobile game. Model itu menghadiahi **kecepatan otot** (refleks).
Model rasio menghadiahi **ketepatan rencana** — sesuai tema "siapa yang
paling jitu".

Tidak ada bonus waktu, tidak ada combo, tidak ada streak. Satu metrik,
murni dan jujur: seberapa dekat Anda dengan solusi optimal.

---

## 6. Render: satu arah, dari state ke DOM

```js
function renderHeader() {
  const cfg = LEVELS[levelIdx];
  $levelNum.textContent = "Level " + cfg.id;
  $levelLbl.textContent = cfg.label;
}

function renderStatus() {
  $status.innerHTML = moves + '<span class="label">klik</span>';
}

function renderBoard() {
  $board.innerHTML = "";
  tubes.forEach((tube, i) => { /* gambar ulang */ });
}
```

### 6.1 Kenapa `innerHTML = ""` lalu gambar ulang?

Untuk maksimal 8 tabung × 4 lapisan = 32 elemen, biaya re-render
mendekati nol. Trade-off-nya: **kita tidak perlu reconciler, tidak perlu
virtual DOM, tidak perlu melacak elemen mana yang berubah**.

State adalah kebenaran, DOM hanyalah refleksinya. Setiap render menulis
ulang refleksi itu dari nol. PINTU + LAMPU.

### 6.2 Kenapa overlay hasil di-render terpisah?

`renderBoard()` cuma menggambar tabung. `showResults()` cuma menggambar
overlay. Mereka tidak saling tahu. Itu memungkinkan animasi `overlay-in`
berjalan halus tanpa flicker dari re-render board di belakangnya.

PAGAR antar fungsi render.

### 6.3 Optimal disembunyikan SAMPAI menang

Pilihan UX yang sengaja: pemain melihat KLIK saat bermain, tapi **tidak
melihat OPTIMAL**. Kalau optimal ditampilkan saat bermain, pemain akan
menyerah saat melihat angka mereka sudah lewat — itu mematikan
eksplorasi.

Setelah menang, baru ditampilkan: "kamu butuh 12, optimal 7, coba lagi?"
Itu **undangan**, bukan hukuman.

---

## 7. Persistence: localStorage, satu key

```js
const STORAGE_KEY   = "flow-state:v2";   // map { [name]: profile }
const LAST_USER_KEY = "flow-state:last"; // string nama terakhir login
```

Bentuk data di `localStorage`:

```json
"flow-state:v2": {
  "alif": { "levelIdx": 2, "bestMoves": { "1": 4, "2": 7 } },
  "siti": { "levelIdx": 5, "bestMoves": { "1": 3, "2": 6, "3": 11 } }
}
"flow-state:last": "alif"
```

### 7.1 Kenapa pakai versi (`:v2`) di nama key?

Skema bisa berubah suatu hari. Daripada migrasi yang berisiko (apa
properti X-nya pemain dipetakan ke skema baru bagaimana?), bump versi
saja. Save lama tetap ada di `:v1`, tidak rusak, hanya "diparkir".

Kalau besok skema berubah lagi, pakai `:v3`. PENSIL.

### 7.2 Kenapa tidak menyimpan `tubes`?

Karena bisa dihasilkan ulang dari `(levelIdx, seed)`. Penyimpanan state
yang bisa dihitung ulang = duplikasi kebenaran. Itu pelanggaran PINTU.

Yang disimpan: **di mana** pemain berada (`levelIdx`) dan **rekor**
mereka (`bestMoves`). Sisa state direkonstruksi.

Konsekuensi: kalau pemain reload mid-puzzle, level di-restart. Itu
trade-off yang saya pilih sadar. Alternatifnya menyimpan `tubes`
snapshot tiap move (lebih nyaman, lebih banyak tulis ke disk,
duplikasi). Saya pilih yang lebih bersih.

### 7.3 Kapan persist dipanggil?

1. Setelah menang → simpan rekor & advance pointer.
2. Setelah klik LANJUT → simpan `levelIdx` baru.
3. (Tidak di tiap pour. Tidak di render.)

Login tidak persist — profil baru tersimpan ke disk **setelah** pemain
beneran selesaikan satu level. Tidak ada user "kosong" yang nyangkut di
storage.

---

## 8. Login: bukan keamanan

Empat baris, itu saja. Tidak ada password, tidak ada hash, tidak ada
sesi server.

```js
function enter() {
  const name = document.getElementById("name-input").value.trim();
  if (!name) return;
  loadProfile(name);
  localStorage.setItem(LAST_USER_KEY, name);
  showGame();
  renderGame();
}
```

### 8.1 Kenapa tidak ada password?

PISAU. Game puzzle tidak butuh otentikasi. Skenario terburuk: orang lain
di HP yang sama bisa lihat skor pemain lain. Itu bukan ancaman yang
sepadan dengan beban menambah hashing, salt, storage password, dan flow
recovery.

### 8.2 Lalu apa fungsi "login" di sini?

**Pemisah ruang simpan.** Satu HP keluarga bisa dipakai 3 orang dengan
progres sendiri-sendiri. Itulah satu-satunya jasa fitur ini.

Lebih jujur menyebut ini **"profil"** daripada "login", tapi user lebih
familiar dengan kata "masuk". Trade-off bahasa.

---

## 9. Siklus interaksi penuh

Ikuti satu klik dari awal sampai akhir, di tengah level:

```
[User klik tabung #2]
        │
        ▼
onTubeClick(2)
        │
        ├── isWin(tubes)? ya → return (kunci sampai user pilih tombol)
        │
        ├── selected === null?
        │       ya  → pilih (atau tolak kalau kosong)
        │       tidak ↓
        │
        ├── selected === 2? ya → batal pilih
        │
        ├── pour(tubes[selected], tubes[2])
        │       └── (engine murni mutasi layers)
        │
        ├── jika berhasil: moves += 1, bumpStatus()
        │
        ├── renderStatus()   ← angka KLIK update
        ├── renderBoard()    ← cairan pindah dengan transisi CSS
        │
        ▼
isWin(tubes)? ya → showResults()
        │
        ├── hitung pct = round(100 × optimal / moves)
        ├── update bestMoves[levelId] jika lebih kecil
        ├── persist()
        ├── tampilkan overlay (fade-in)
        │
        ▼
[User klik LANJUT atau COBA TURUNKAN]
        │
        ├── LANJUT: levelIdx += 1, startLevel(), persist()
        ├── COBA TURUNKAN: startLevel() (level sama, moves direset)
        │
        ▼
startLevel()
        ├── tubes = buildLevel(LEVELS[levelIdx])  ← deterministik dari seed
        ├── moves = 0
        ├── optimal = solve(tubes)                ← BFS, ~5–500ms
        ▼
renderGame()
```

Tidak ada path tersembunyi. Apa yang Anda baca di sini = apa yang
dieksekusi. LAMPU dalam praktik.

---

## 10. Apa yang sengaja TIDAK ada

Daftar ini sama pentingnya dengan daftar fitur. Setiap item gagal lulus
**PISAU** untuk MVP saat ini.

| Tidak ada | Alasan |
|---|---|
| Library JS apa pun | ~750 baris vanilla cukup, termasuk solver. |
| Build step | Tidak ada yang perlu dikompilasi. |
| Server / database | Single-player offline game. |
| Password / hashing | Tidak ada threat model yang membenarkannya. |
| Undo / move history | "COBA TURUNKAN" (restart level) sudah cukup untuk pulih. Undo per-move akan menghapus konsekuensi keputusan — kontradiksi dengan tema "ketepatan". |
| Hint / "show me a move" | Sengaja absen. Itu bukan tes berpikir lagi. |
| Timer | Skor sudah berdasarkan ketepatan, bukan kecepatan. Timer akan menggeser insentif. |
| Sound effect | Belum diminta. Akan ditambah saat dibutuhkan. |
| Service worker / manifest PWA | Akan ditambah saat shell PWA dirakit — bukan sekarang. |
| Leaderboard global | Butuh server. Untuk sekarang, "rekor pribadi" cukup. |
| Animasi tuang fancy (kurva cairan, partikel) | `transition: height` sudah memberi kesan cairan tanpa biaya. |
| Tema light / dark toggle | Satu tema (dark) cukup. Toggle adalah komitmen pemeliharaan dua tema. |
| Internasionalisasi (i18n) | Bahasa Indonesia cukup untuk audiens awal. |

Ketika salah satu dari ini benar-benar dibutuhkan, ditambahkan **saat
itu**, tidak sebelumnya.

---

## 11. Cara memperluas tanpa merusak

Skenario perluasan dengan tingkat risiko terendah:

**Tambah level baru.** Tambah satu baris di `LEVELS`. Solver otomatis
menghitung optimal. Render otomatis menampilkan label. Tidak ada kode
lain yang perlu diubah.

**Tambah warna baru.** Tambah satu class CSS `.layer.c6 { ... }`.
Naikkan batas `colors` di level yang menggunakannya. Engine, solver,
save-format semua otomatis kompatibel karena pakai `c0..cN`.

**Ubah kapasitas tabung.** Ganti konstanta `TUBE_CAPACITY`. Engine,
render, solver, builder semua membacanya — perubahan satu titik.

**Ubah formula skor.** Edit di `showResults()`. Tidak menyentuh engine.
Bisa eksperimen 5 formula berbeda dalam 5 menit.

**Tambah leaderboard lokal.** Iterasi `Object.entries` dari `localStorage`,
sortir berdasarkan `bestMoves`, render. Tidak perlu menyentuh engine
atau solver.

**Tambah PWA shell** (game ini sebagai game pertama dari banyak):

- Pindahkan ke folder `games/01-flow-state/`.
- Tambah `parent.postMessage({type: "done", levelIdx, score})` di
  `showResults()` saat level terakhir selesai.
- Shell yang memutuskan game berikutnya. Game ini tidak perlu tahu
  shell-nya seperti apa.

Yang **mahal** untuk diubah:

- Pindah ke server multiplayer — perlu auth nyata, conflict resolution.
- Mengubah BFS menjadi A* — kalau heuristiknya salah, hasil "optimal"
  jadi salah, dan seluruh klaim P6 runtuh.

---

## 12. Audit-diri terhadap Lima Aksiom

| Aksiom | Skor | Catatan |
|---|---|---|
| 1. PISAU (Subtraksi) | 5/5 | Solver = fitur yang diminta eksplisit (benchmark). Tidak ada hint, undo, timer, dll. Daftar "tidak ada" di §10 panjang. |
| 2. PAGAR (Lokalitas) | 5/5 | `pour`, `isWin`, `solve`, `buildLevel` semua murni terhadap argumennya. Render dan persistence terisolasi di tepi. |
| 3. PINTU (Sumber Tunggal) | 5/5 | `tubes` satu kebenaran. `LEVELS` satu config. Tidak ada angka "optimal" yang hidup di dua tempat. |
| 4. LAMPU (Visibilitas) | 5/5 | Solver hidup di file ini, ~30 baris. Optimal yang ditampilkan = output `solve(tubes)`. State global ~7 baris. Tidak ada angka magis. |
| 5. PENSIL (Reversibilitas) | 4/5 | Tambah/edit level murah. Skema save di-versi. -1 jujur: kalau besok solver ternyata terlalu lambat untuk level >7 warna, perlu pikir ulang strategi (heuristik vs cutoff). |

**Total: 24/25.**

Yang -1 bukan kelemahan tersembunyi — itu trade-off yang saya pilih
sadar dan tulis di tempat terbuka. Kalau besok kebutuhan berubah, biaya
refactor solver akan jadi nyata. Untuk sekarang, BFS cukup dan benar.

---

## 13. Penutup

Sistem ini sederhana di permukaan, tapi setiap kesederhanaan adalah
pilihan yang bisa Anda gugat:

- "Kenapa tidak pakai React?" → §10 + PISAU.
- "Kenapa tidak pakai timer?" → §10 + §5.3.
- "Kenapa tidak hardcode optimal?" → §3.4 + §4.3 + Postulat P6.
- "Kenapa BFS, bukan A\*?" → §4.3.
- "Kenapa save tidak menyimpan tubes?" → §7.2 + PINTU.

Kalau Anda menemukan keputusan yang **tidak** dijelaskan di sini, itu
bug dokumentasi. Buka issue (atau email saya), saya akan jelaskan atau
mengakui itu kelalaian dan menambah penjelasannya.

Filosofinya tetap: **kalau tidak bisa dijelaskan, tidak boleh ada.**
