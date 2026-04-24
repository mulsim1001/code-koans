# CHEAT.md — Panduan Solusi Optimal

> Dokumen ini bukan kunci jawaban yang dihafal. Ini peta cara *berpikir*.
> Kalau kamu cuma menyalin langkah, kamu menang sekali; kalau kamu menyerap
> heuristiknya, kamu menang setiap kali level baru muncul.
>
> Disusun dengan disiplin yang sama dengan kodenya: Necessity (cuma yang
> dipakai), Locality (tiap brick berdiri sendiri), Single Source (satu
> notasi), Visibility (semua langkah eksplisit), Reversibility (kalau salah,
> ulang dari level — tidak ada penalti tersembunyi).

---

## 0. Prinsip Lintas-Brick

Enam brick punya satu pola: **state minimum + interaksi tunggal +
feedback live**. Skor optimum selalu = `optimal / langkahmu`. Maka:

1. **Baca dulu, jangan tap dulu.** Tiap tap = +1 di counter. Tap acak =
   utang persen.
2. **Cari satu langkah yang menyelesaikan banyak hal.** Brick ini dirancang
   sehingga "langkah elegan" eksis di tiap level — bukan kebetulan, tapi
   konsekuensi Aksiom 1.
3. **Trust the live trace.** Tiga brick (Connector, Guardian, Optimizer)
   memperlihatkan akibat tap secara real-time. Itu bukan hint, itu
   *visibility*. Pakai.
4. **Kalau ragu: reset.** Tombol "Ulang" gratis. Di Flow State bahkan ada
   kondisi `progress` (counter best terhitung dari pencapaian terendah).

---

## 1. FLOW STATE — World 1 (The Architect)

### Mekanika singkat
- Tabung kapasitas **4**. Tap tabung sumber → tabung tujuan.
- Tuangan valid: warna teratas sumber **sama** dengan warna teratas tujuan
  (atau tujuan kosong), dan tujuan **masih punya ruang**.
- Menang: tiap tabung kosong, atau berisi 1 warna penuh (4 segmen sama).
- Optimal: dihitung BFS saat boot — itu **angka pasti**, bukan estimasi.

### Heuristik utama (urut prioritas)

**H1. Hitung "segmen" tiap warna.** Satu warna mungkin tersebar jadi
2-3 segmen. Tujuan akhir: tiap warna = 1 segmen panjang 4. Maka batas
bawah teoretis langkah = `Σ(segmen − 1)`. Optimal BFS biasanya = ini
± 1-2.

**H2. Cari "rantai bebas".** Kalau top tabung A = X, dan ada tabung B
yang juga top X dengan ruang kosong, **tuang A→B sebelum apa pun**. Ini
gratis: 1 langkah, mengurangi 1 segmen, kadang membuka warna baru di A
yang juga bisa langsung dituang.

**H3. Tabung kosong = aset langka.** Jangan isi tabung kosong dengan
warna yang akan kamu pindahkan lagi. Pakai tabung kosong **hanya** untuk:
- Membongkar tabung "tertimbun" (warna target di bawah, warna lain di
  atas) — pindahkan yang atas ke tabung kosong, lalu tabung sumber bisa
  diteruskan.
- Menampung warna yang sudah jelas tujuannya (≥3 segmen sudah
  terkumpul di satu tabung — tinggal final fill).

**H4. Identifikasi "warna home".** Untuk tiap warna, tentukan **satu**
tabung yang akan jadi rumahnya — biasanya tabung yang sudah punya
segmen terbanyak warna itu di bawah. Semua tuang warna itu mengarah ke
sana. Jangan mengubah pikiran di tengah jalan.

**H5. Hindari "split". Setelah kamu tuang warna X dari A ke B,
**jangan** lalu tuang X dari C ke A. Itu memecah lagi. Kecuali A nanti
akan dipakai sebagai tabung kosong — keputusan eksplisit.

### Walkthrough per level

> Catatan: seed tetap, jadi puzzle awal tiap level **selalu sama**.
> Setelah pertama main, posisi awal akan kamu hafal.

**L1 — "Pemanasan" (2 warna, 4 tabung).**
2 warna × 4 = 8 cell, 2 tabung kosong. Trivial. Cari tabung dengan top
warna A → tuang ke tabung lain yang juga top A. Ulangi. Selesai dalam
3-5 langkah. Optimal ≈ 3-4.

**L2 — "Tiga Warna" (3 warna, 5 tabung).**
2 tabung buffer. Strategi: pilih warna paling "terpencar" → konsolidasi
dulu. Biasanya solvable dalam 6-9 langkah.

**L3 — "Ruang Sempit" (3 warna, 4 tabung).**
**Hanya 1 tabung kosong** untuk 3 warna. Ini level paling padat di MVP.
Aturan ketat: pertama, identifikasi tabung yang **paling siap** (top &
sub-top sama warna) — selesaikan itu dulu untuk bebaskan satu tabung
penuh. Setelah itu kamu punya 2 buffer. Hati-hati dengan jebakan "all
top berbeda" — kadang harus split sementara.

**L4 — "Empat Warna" (4 warna, 6 tabung).**
2 buffer. Pakai H4 keras — tetapkan 4 tabung "home" sejak awal,
selesaikan satu per satu. Urutan ideal: warna yang segmen-bawahnya
sudah panjang dulu.

**L5 — "Kepadatan" (4 warna, 5 tabung).**
Hanya 1 buffer untuk 4 warna. Sama seperti L3 tapi lebih ekstrem.
Wajib H1 (hitung segmen) dulu — tanpa peta, kamu akan deadlock.

**L6 — "Lima Warna" (5 warna, 7 tabung).**
2 buffer untuk 5 warna. Kompleks tapi longgar. Pelajaran: **jangan
terburu-buru menuang dari tabung yang "rapi" hanya karena top-nya
match** — kamu akan rusak konfigurasi yang setengah jadi.

**L7 — "Enam Warna" (6 warna, 8 tabung).**
2 buffer. Mirip L6 dengan satu warna ekstra. Kalau buntu, undo via
"Ulang" lebih murah daripada memaksa. Optimal cukup tinggi (>20
langkah biasanya), jadi tiap +1 langkah ekstra cuma -3-5%; tetap
bisa hit 100% kalau peta dibuat sebelum tap pertama.

### Tanda kamu sudah dekat optimal
- Persen ≥ 90% di percobaan kedua.
- Kamu jarang menuang ulang warna yang sudah dipindahkan.
- Tidak ada "tabung yang sebentar penuh lalu kosong lagi" di rekaman
  mental kamu.

---

## 2. CONNECTOR — World 3 (The Connector)

### Mekanika singkat
- Grid 5×5. Tap cell kosong → cycle ke 7 state pipa:
  `EMPTY → ─ → │ → └ → ┌ → ┐ → ┘ → EMPTY ...`
- Tiap tap = 1 langkah. Untuk dapat pipa lurus vertikal `│` perlu **2 tap**;
  untuk `┐` perlu **5 tap**; dst. Itu sumber utama bocornya skor.
- Menang: tiap source tersambung ke sink dengan warna match dan
  arah port yang benar.

### Heuristik utama

**H1. Pilih state termurah.** Urutan biaya tap dari state EMPTY:
| State | Bentuk | Tap |
|-------|--------|-----|
| `─`   | STR_H  | 1   |
| `│`   | STR_V  | 2   |
| `└`   | COR_NE | 3   |
| `┌`   | COR_ES | 4   |
| `┐`   | COR_SW | 5   |
| `┘`   | COR_WN | 6   |

→ **Pilih jalur yang menggunakan state-state nomor kecil dulu.**
Lurus selalu lebih murah dari belok. Belok `└`/`┌` lebih murah dari
`┐`/`┘`.

**H2. Cycle salah arah = mahal.** Kalau kamu butuh `─` (1 tap) tapi
sudah salah tap jadi `│` (2 tap), untuk balik ke `─` butuh **6 tap
lagi** (cycle hampir penuh). Pikir dulu, baru tap.

**H3. Source/sink fixed.** Kotak ber-bulatan-warna tidak bisa
ditap. Hanya cell di antaranya yang bisa diisi.

### Walkthrough lengkap

**L21 "Hubungkan" — optimal 6.**
Source `(0,2)` arah Selatan. Sink `(4,2)` arah Utara.
Solusi: isi `(1,2)`, `(2,2)`, `(3,2)` masing-masing dengan `│` (STR_V).
- Tap tiap cell **2×** (EMPTY → ─ → │). Total: 3 cell × 2 = **6 tap**.
- Jangan iseng tap ke 3× (jadi `└`) — langsung -50% skor.

**L22 "Belok" — optimal 15.**
Source `(0,0)` arah Selatan. Sink `(4,4)` arah Utara.
Jalur termurah = bentuk L: turun di kolom 0, belok kanan di baris 3,
naik di kolom 4 ke sink.

Jalur eksplisit (15 tap):
| Cell  | Pipa | Tap |
|-------|------|-----|
| (1,0) | `│`  | 2   |
| (2,0) | `│`  | 2   |
| (3,0) | `└`  | 3   | ← belok dari Utara ke Timur
| (3,1) | `─`  | 1   |
| (3,2) | `─`  | 1   |
| (3,3) | `─`  | 1   |
| (3,4) | `┘`  | 6   | ← Wait — `┘` = W↔N (6 tap)
|       |      |     |
| **Total** |  | **2+2+3+1+1+1+6 = 16** |

Hmm, itu 16. Optimal kode bilang 15. Maka jalur lain:
| Cell  | Pipa | Tap |
|-------|------|-----|
| (1,0) | `│`  | 2   |
| (2,0) | `└`  | 3   | ← belok di baris 2
| (2,1) | `─`  | 1   |
| (2,2) | `─`  | 1   |
| (2,3) | `─`  | 1   |
| (2,4) | `┐`  | 5   | ← S↔W (5 tap)
| (3,4) | `│`  | 2   |
| **Total** |  | **15** ✓ |

Atau simetrisnya (belok di baris 1 atau 3 — biaya total sama selama
hanya 1 belokan tipe `└` + 1 belokan tipe `┐`).

**Pelajaran:** 1× `└` (3) + 1× `┐` (5) lebih murah daripada 1× `└` (3)
+ 1× `┘` (6). Selalu pilih sudut bernomor cycle kecil bila bisa.

**L23 "Dua jalur" — optimal 12.**
Source warna 0 di `(0,1)` → sink `(4,1)`. Source warna 1 di `(0,3)` →
sink `(4,3)`.
Kedua jalur lurus vertikal, paralel, tidak saling silang.
- Kolom 1: `(1,1) (2,1) (3,1)` = 3× `│` × 2 tap = 6
- Kolom 3: `(1,3) (2,3) (3,3)` = 3× `│` × 2 tap = 6
- **Total: 12 tap.**

Godaan: bikin jalur menyilang/zigzag = mahal. Tahan.

---

## 3. GUARDIAN — World 2 (The Guardian)

### Mekanika singkat
- Antrian item warna (c0, c1) lewat dari kiri ke kanan, melewati 1+
  filter sebelum sampai sink.
- Filter punya 3 state: **OPEN** → **ONLY_C0** → **ONLY_C1** → OPEN.
  Tap = cycle ke state berikutnya.
- Menang: jumlah item tiba per warna **persis sama** dengan demand
  (tidak boleh kurang, tidak boleh lebih).

### Heuristik utama

**H1. Hitung demand vs queue dulu.**
- Kalau demand `[c0, c1]` = total queue per warna → **OPEN cukup, 0
  tap**. Ini level "tahan godaan".
- Kalau demand `[X, 0]` → ONLY_C0 (1 tap dari OPEN).
- Kalau demand `[0, X]` → ONLY_C1 (2 tap dari OPEN).
- Kalau demand parsial (`[2, 1]` dari queue `[0,1,0,1,0,1]`) → tidak
  ada solusi 1-filter; level itu butuh ≥ 2 filter (belum ada di MVP).

**H2. Filter di posisi awal selalu OPEN.** Setiap tap bergerak searah
jarum cycle. Pilih jumlah tap minimum:
- Mau OPEN → 0 tap (atau 3 tap kalau sudah terlanjur)
- Mau ONLY_C0 → 1 tap
- Mau ONLY_C1 → 2 tap

### Walkthrough lengkap

**L11 "Saring" — optimal 1.**
Queue `[0,1,0,1,0]`, demand `[3,0]`. Filter ke ONLY_C0 (**1 tap**).
- 3 c0 lolos, 2 c1 tersangkut. Match.

**L12 "Loloskan" — optimal 0.**
Queue `[0,1,0,1,0,1]`, demand `[3,3]`. Filter sudah OPEN → semua lolos.
- **Jangan tap apa pun.** Buka help, pelajari pesan, lalu tutup.
- Setiap tap = -20%. Tap sekali = 80%.
- Pelajaran inti seri: kadang jawaban terbaik adalah *tidak bertindak*.
  Aksiom 1 dalam bentuk paling murni.

**L13 "Pisah" — optimal 3.**
Dua pipeline:
- Atas: queue `[0,1,0,1]`, demand `[2,0]` → ONLY_C0 (**1 tap**).
- Bawah: queue `[1,0,1,0]`, demand `[0,2]` → ONLY_C1 (**2 tap**).
- Total: **3 tap**.

---

## 4. OPTIMIZER — World 4 (The Optimizer)

### Mekanika singkat
- Pipeline `IN → [slot1] → [slot2] → [slot3] → OUT`.
- Tap slot → cycle: `kosong → buff[0] → buff[1] → ... → kosong`.
- Skor dihitung dari **jumlah slot terisi** saat menang, bukan total
  tap. Eksperimen tap berapa kali pun gratis.
- Optimal = jumlah slot minimum untuk capai target.

### Heuristik utama

**H1. Hitung mundur dari target.** Mulai dari target, balik tiap
operasi: bisakah sampai input dalam 1 langkah? 2? 3?
- Untuk target = `T`, input = `I`:
  - 1 slot? Cek apakah ada buff `f` di palette dengan `f(I) = T`.
  - 2 slot? Untuk tiap buff `f`, hitung `f(I)` lalu cek apakah ada
    `g` dengan `g(f(I)) = T`.
  - dst.

**H2. Multiplikasi beruntun lebih kuat dari penjumlahan beruntun.**
Untuk target besar dari input kecil, prioritaskan `×N` dulu, baru
`+N`. Tapi: `+N` lalu `×M` lebih besar dari `×M` lalu `+N`. Urutan
penting.
- `(I + a) × b = Ib + ab`
- `(I × b) + a = Ib + a`
- Selisih: `a(b−1)`. Pakai `+` **sebelum** `×` untuk hasil lebih besar.

**H3. Slot kosong = gratis.** Slot yang tidak diisi tidak menambah
optimal. Tapi mengisi slot yang akhirnya tidak perlu = -%.

### Walkthrough lengkap

**L31 "Pemanasan" — optimal 1.**
IN=2, GOAL=8, palette `[+2, ×2, +4, +6]`.
- `2 + 6 = 8` → 1 slot. Pasang `+6` di slot mana saja, biarkan dua
  lainnya kosong. **Selesai.**
- Solusi 2-slot juga valid (`2 ×2 +4 = 8`, atau `2 +2 ×2 = 8`) tapi
  -33%.

**L32 "Pilih Jalur" — optimal 2.**
IN=3, GOAL=12, palette `[+1, ×2, ×3, +5]`.
- Solusi A: `3 +1 ×3 = 12` → slot1=`+1`, slot2=`×3`. **2 slot.**
- Solusi B: `3 ×2 ×2 = 12` → slot1=`×2`, slot2=`×2`. **2 slot.**
- Cek 1-slot mustahil: `3+1=4`, `3×2=6`, `3×3=9`, `3+5=8`. Tidak ada
  yang = 12.
- Slot ke-3 biarkan kosong.

**L33 "Pipeline Penuh" — optimal 3.**
IN=1, GOAL=24, palette `[+1, +3, ×2, ×3, +5]`.
- Solusi A: `1 +3 ×2 ×3 = 24` (4 → 8 → 24). **3 slot.**
- Solusi B: `1 +3 ×3 ×2 = 24` (4 → 12 → 24). **3 slot.**
- Solusi C: `1 +5 ×2 +? = ?` (12 → tidak ada `+12`).
- Solusi D: `1 +1 +? ×? = ?` — buntu.
- 2-slot mustahil: max 2-slot = `(1+5) ×3 = 18`, kurang.
- Wajib pakai 3 slot. Pasang.

---

## 5. Anti-Cheat (untuk dirimu sendiri)

Brick ini tidak punya leaderboard publik. Skor tersimpan di
localStorage kamu sendiri. Maka pertanyaan sebenarnya bukan "apakah
aku bisa optimal", tapi "**apakah aku bisa membaca puzzle sebelum
menyentuh**?".

Tiap kali kamu kena <100%, tanya satu hal: di mana tap pertama yang
bisa dihindari kalau kamu duduk diam 5 detik lebih lama? Itu seluruh
filosofinya. Brick ini adalah pengingat bahwa **kecepatan tanpa
direksi adalah utang**, dan tiap utang punya tanggal jatuh tempo.

— guru.
