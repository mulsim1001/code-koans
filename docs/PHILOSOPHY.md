# 5 AKSIOM — Detail Lengkap

Tiap aksiom punya struktur yang sama:
1. **Inti** — 1 kalimat
2. **Analogi visual** — supaya melekat
3. **Tes praktis** — 1 pertanyaan kunci
4. **Lulus vs Gagal** — contoh konkret
5. **Anti-pattern** — bentuk pelanggaran yang sering muncul
6. **Hubungan dengan aksiom lain**

---

## AKSIOM 1 — NECESSITY (Keperluan)

### Inti
> Tiap baris kode, tiap dependency, tiap kolom database, tiap file, harus
> bisa dijustifikasi keberadaannya dengan masalah konkret yang dipecahkan.

### Analogi visual
Patung Michelangelo: dia bilang patungnya sudah ada di dalam batu — tugasnya
hanya **menghilangkan** yang bukan patung. Kode elegan dibuat bukan dengan
menambah, tapi dengan terus menghapus sampai yang tersisa hanya esensi.

### Tes praktis
> **"Kalau saya hapus elemen ini, sistem masih jalan benar?"**
>
> Kalau ya → **hapus**. Tidak ada negosiasi.

### Lulus vs Gagal

| Lulus ✅ | Gagal ❌ |
|---|---|
| Konstanta `MAX_PER_RUN = 20` (cap anti-spam) | Konstanta `THEME_COLOR = "blue"` yang tidak pernah diimport |
| Tabel `seen_jobs` (mencegah duplicate kirim) | Kolom `created_by` yang selalu di-set "system" |
| Function `clean_html()` (RSS punya tag HTML) | Function `format_phone_number()` di app yang tidak menerima nomor telepon |
| Dependency `feedparser` (parse RSS) | Dependency `lodash` cuma untuk `_.isEmpty()` (stdlib bisa) |

### Anti-pattern

1. **"Nanti mungkin perlu"** — bentuk paling umum. Jawaban: tambahkan **saat**
   benar-benar perlu, bukan sebelumnya. Kode yang tidak ada tidak bisa bug.
2. **"Best practice katanya"** — bukan justifikasi. Justifikasi = masalah
   konkret di sistem **kamu** yang dipecahkan oleh praktik itu.
3. **Defensive coding tanpa ancaman nyata** — `try/except Exception: pass`
   yang menutup semua error. Hapus, biarkan gagal terlihat (lihat Aksiom 4).
4. **Konfigurasi 17 environment variable** karena "fleksibilitas". Sebagian
   besar tidak pernah diubah. Inline default-nya, sisakan yang benar-benar
   beragam antar deployment.
5. **Wrapper class yang tidak menambah perilaku** — `UserService` yang cuma
   meneruskan ke `userRepo`. Hapus, panggil langsung.

### Hubungan
- Necessity adalah **prasyarat** Aksiom 3 (Single Source) — kalau tidak perlu
  ada, dia juga tidak akan diduplikasi.
- Necessity sering bertabrakan dengan keinginan untuk "future-proof". Tahan
  godaan itu — masa depan jarang datang seperti dibayangkan.

---

## AKSIOM 2 — LOCALITY (Kelokalan)

### Inti
> Setiap unit (fungsi, modul, tabel, komponen) harus self-contained.
> Input eksplisit, output terprediksi, tidak ada efek samping tersembunyi.

### Analogi visual
*Elements* karya Euclid: tiap teorema dibangun dari definisi & teorema
sebelumnya, secara eksplisit dirujuk. Tidak ada "anggaplah" tanpa basis. Kamu
bisa baca proposisi 47 (teorema Pythagoras) dan menelusuri ke belakang sampai
5 postulat awal — semua mata rantai terlihat.

### Tes praktis
> **"Bisakah saya pahami fungsi/modul ini hanya dengan membaca dirinya
> sendiri, tanpa harus membuka 5 file lain?"**
>
> Kalau tidak → refactor sampai bisa.

### Lulus vs Gagal

| Lulus ✅ | Gagal ❌ |
|---|---|
| `def passes(job, filters)` — input eksplisit, return bool | `def passes(job)` yang baca `filters` dari global |
| Function murni — sama input → sama output | Function yang baca env var di tengah jalan |
| Modul utility tanpa state internal | Singleton yang menyimpan state lintas request |
| Database table dengan FK eksplisit | Table dengan kolom `metadata: JSON` berisi referensi implisit |

### Anti-pattern

1. **Global mutable state** — variable global yang di-mutate dari banyak
   tempat. Setiap pembaca harus tahu siapa yang mengubahnya kapan.
2. **Deep inheritance** — `class A → B → C → D`. Untuk paham `D.method()`
   kamu harus baca 4 file. Pakai composition, bukan inheritance, bila bisa.
3. **Service locator / DI container yang ajaib** — fungsi mendapat dependency
   dari "dimana-mana" tanpa pass eksplisit.
4. **Magic strings/numbers** tersebar — `if status == 7:` di banyak file.
   Konsolidasikan ke enum/konstanta dengan nama (juga Aksiom 4).
5. **God file** — 2.000 baris yang tahu segalanya. Pecah berdasarkan tanggung
   jawab.

### Hubungan
- Locality membuat Aksiom 4 (Visibility) mungkin — kalau setiap unit lokal,
  perilaku terlihat dari kode-nya sendiri.
- Locality **tidak berarti** memecah jadi banyak file kecil. Kalau pemecahan
  membuat 2 unit harus selalu dipanggil bersama, gabungkan.

---

## AKSIOM 3 — SINGLE SOURCE OF TRUTH (Sumber Tunggal)

### Inti
> 1 konsep punya tepat 1 representasi. Kalau muncul di 2 tempat, satu di
> antaranya adalah salinan yang akan jadi usang — itu utang.

### Analogi visual
Konsep Zen *mu* (無): kekosongan yang produktif. Vas yang kosong baru
berfungsi sebagai vas. Duplikasi mengisi ruang tanpa menambah nilai —
kebalikan dari *mu*.

### Tes praktis
> **"Konsep ini muncul di berapa lokasi di sistem saya?"**
>
> Lebih dari 1 → **konsolidasi**.

### Lulus vs Gagal

| Lulus ✅ | Gagal ❌ |
|---|---|
| Daftar keyword filter di `filters.yml` saja | Daftar keyword di YAML + di-hardcode untuk "fallback" di kode |
| Schema DB di migration file | Schema di SQL + di kelas ORM + di TypeScript types (manual) |
| 1 konstanta `MAX_PER_RUN`, di-import | Angka `20` ditulis di 4 tempat berbeda |
| URL endpoint di `config.yml` | URL endpoint di config + di docs (yang kemudian usang) |

### Anti-pattern

1. **Copy-paste fungsi** dengan modifikasi kecil. Refactor jadi fungsi
   parameterized.
2. **Comment yang menjelaskan kode** — comment akan usang, kode terus
   berubah. Kalau kode tidak self-explanatory, refactor kodenya.
3. **Validation logic di frontend + backend** dengan aturan berbeda. Pilih
   satu sumber kebenaran (biasanya backend), generate atau share ke frontend.
4. **Configuration di env var + di config file + di kode** dengan precedence
   rumit. Pilih satu lokasi untuk tiap setting.
5. **Tabel database dengan denormalisasi tanpa alasan performa** — kolom
   `total_orders` di tabel users yang harus disinkronkan manual.

### Hubungan
- Single Source bekerja sama dengan Aksiom 5 (Reversibility) — kalau hanya 1
  tempat, mengubahnya juga reversible secara murah.
- Pengecualian: **caching** untuk performa adalah duplikasi yang dibenarkan,
  tapi cache harus punya invalidation eksplisit (Aksiom 4).

---

## AKSIOM 4 — VISIBILITY (Keterlihatan)

### Inti
> Tidak ada hidden state, tidak ada magic. Setiap perubahan state harus
> eksplisit di kode. Behavior bisa diprediksi dari membaca, tanpa
> menjalankan.

### Analogi visual
Sketsa anatomi Da Vinci: dia membuka tubuh manusia — bukan hanya kulit luar,
tapi otot, tulang, organ. Tiap bagian terlihat, tiap fungsi bisa ditelusuri.
Sistem yang baik adalah sistem yang bisa "dibedah" sekali baca.

### Tes praktis
> **"Bisakah saya prediksi output dari membaca kode, tanpa menjalankannya?"**
>
> Kalau tidak → ada hidden state → cari & buat eksplisit.

### Lulus vs Gagal

| Lulus ✅ | Gagal ❌ |
|---|---|
| Fungsi murni: `f(x) = y` deterministik | Fungsi yang return berbeda untuk input sama (membaca DB internal) |
| Error eksplisit: `raise ValueError("...")` | Error ditelan: `try: ... except: pass` |
| Dependency injection eksplisit | Auto-discovery: framework menemukan & memanggil sendiri |
| Log tiap aksi penting | Operasi diam-diam yang baru terlihat saat ada bug |

### Anti-pattern

1. **Decorator yang mengubah behavior fungsi** — `@retry` yang diam-diam
   memanggil 3×. Tahu ada retry baru saat bug timing.
2. **Auto-loading / auto-discovery** — framework yang mencari file dengan
   nama tertentu lalu memanggilnya. "Magic" yang menyenangkan saat semua
   bekerja, neraka saat tidak.
3. **Random behavior tanpa justifikasi** — `random.choice(USER_AGENTS)` di
   path utama. Kalau random benar-benar perlu, isolasi di 1 fungsi & dokumentasikan.
4. **Caching diam-diam** — fungsi yang menyimpan hasil tanpa terlihat.
   Konsumen tidak tahu kapan data refresh.
5. **Try/except telanjang** — `except Exception: pass` menyembunyikan
   kegagalan. Kalau memang ingin abaikan, sebutkan jenis exception spesifik
   dan log.

### Hubungan
- Visibility membuat debugging mungkin. Sistem yang opak hanya bisa
  di-debug dengan mengubahnya (lalu lebih opak lagi).
- Visibility menjadi sulit kalau Aksiom 2 (Locality) gagal — efek samping
  tersembunyi tidak terlihat lokal.

---

## AKSIOM 5 — REVERSIBILITY (Keterbalikan)

### Inti
> Tiap keputusan harus murah untuk di-undo. Konfigurasi di file teks, bukan
> di-bake ke kode. Migrasi additive, bukan destruktif. Pilihan vendor pakai
> standar terbuka.

### Analogi visual
Zen *non-attachment* (執着しない): tidak terikat pada apa yang dimiliki.
Kalau setiap keputusan bisa "dilepas" tanpa rasa sakit, kamu lebih bebas
membuat keputusan. Reversibility = kebebasan operasional.

### Tes praktis
> **"Kalau saya salah dan harus kembali, berapa biaya?"**
>
> Harus mendekati 0.

### Lulus vs Gagal

| Lulus ✅ | Gagal ❌ |
|---|---|
| Filter keyword di YAML — edit & push | Filter di-hardcode dalam method, butuh deploy |
| `ALTER TABLE ADD COLUMN` (additive) | `DROP COLUMN data` tanpa backup |
| Pakai PostgreSQL standar | Pakai feature proprietary cloud yang lock-in |
| Cron job yang bisa di-disable dengan flag | Cron job yang menulis ke shared state tanpa flag |

### Anti-pattern

1. **Hardcode credential / endpoint / threshold** di kode. Mengubahnya
   butuh deploy (= biaya tinggi).
2. **Migration destruktif tanpa backup** — `DROP COLUMN`. Kalau salah,
   data hilang.
3. **Vendor lock-in** — pakai 17 service AWS proprietary. Pindah cloud =
   rewrite. Pakai standar (PostgreSQL, S3-compat, OpenAPI) bila ada.
4. **Konfigurasi di-bake ke binary** — harus rebuild untuk ubah. Pisahkan
   config dari binary.
5. **Keputusan arsitektur besar tanpa exit strategy** — "kita pakai
   microservices" tanpa rencana kapan/bagaimana balik ke monolith bila perlu.

### Hubungan
- Reversibility memungkinkan eksperimen — kalau murah balik, kamu lebih
  berani mencoba.
- Reversibility difasilitasi oleh Aksiom 1 (Necessity) — sistem yang ramping
  lebih mudah dimodifikasi.

---

## Hubungan antar aksiom (peta)

```
        NECESSITY (1)  ◄────── basis dari semua
              │
              ▼
        SINGLE SOURCE (3) ◄── konsekuensi: kalau perlu, taruh sekali saja
              │
              ▼
        LOCALITY (2)  ◄────── unit terkecil yang berdiri sendiri
              │
              ▼
        VISIBILITY (4) ◄───── konsekuensi: lokal & tunggal = terlihat
              │
              ▼
        REVERSIBILITY (5) ◄── hasilnya: sistem yang bebas berubah
```

Aksiom 1 adalah akar. Tanpa Necessity, 4 aksiom lain hanya membungkus
kompleksitas yang tidak perlu ada sejak awal.

---

## Cara memakai aksiom dalam keputusan harian

Setiap kali kamu mau:

- **Tambah dependency** → tes Aksiom 1.
- **Tambah file** → tes Aksiom 1 dan 3.
- **Tambah parameter ke fungsi** → tes Aksiom 2 (apakah membuatnya self-contained?).
- **Tambah caching** → tes Aksiom 4 (apakah invalidation eksplisit?).
- **Pilih vendor / framework** → tes Aksiom 5 (exit cost?).

Kalau gagal salah satu — tunda. Cari versi yang lulus. Itulah cara
mengukir, bukan menambal.
