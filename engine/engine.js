/* ============================================================
 * ZEN ENGINE v0.4 — shared helpers untuk seri "Brick by Brick"
 * Vanilla JS, expose 1 global: window.Engine
 * ============================================================
 *
 * KONTRAK:
 *   - Pure functions sebisa mungkin (Aksiom 2: Locality).
 *   - 1 fungsi = 1 tanggung jawab (Aksiom 1: Necessity).
 *   - Tidak menyentuh DOM kecuali fungsi yang diberi $el eksplisit
 *     (Engine.bumpStatus). Tidak ada hidden global state (Aksiom 4).
 *   - Brick boleh hapus pemakaian engine kapan saja: cukup ganti
 *     Engine.X() dengan inline definisi (Aksiom 5: Reversibility).
 *
 * API:
 *   Engine.cycle(arr, current)            → next item, wrap around
 *   Engine.rng(seed)                      → deterministic xorshift32
 *   Engine.loadAll(key)                   → parsed JSON or {} (defensive)
 *   Engine.saveAll(key, data)             → localStorage.setItem
 *   Engine.bumpStatus($el)                → trigger pop animation pada
 *                                            element kelas .bumped
 *   Engine.maybeAutoWin(isWinFn, showFn,  → defer overlay kalau level
 *                       delay=900)         start sudah-menang
 *   Engine.registerPWA(swPath)            → register SW dengan error
 *                                            eksplisit ke console.warn
 *   --- v0.3 ---
 *   Engine.events.on(name, fn)            → subscribe; return unsubscribe fn
 *   Engine.events.off(name, fn)           → unsubscribe manual
 *   Engine.events.emit(name, payload)     → dispatch, swallow listener errors
 *   Engine.validateLevel(schema, cfg,ctx) → throw eksplisit kalau salah
 *                                            shape; return cfg kalau OK
 *   Engine.recorder.start(brick)          → reset buffer, pasang listener
 *   Engine.recorder.stop()                → lepas listener
 *   Engine.recorder.serialize() → string  → base64url dari tap buffer
 *   Engine.recorder.decode(str) → array   → inverse serialize; [] kalau gagal
 *   Engine.recorder.replay(taps,fn,delay) → jadwalkan fn(tap) per tap
 *   Engine.loadLevels(path,schema,ctx?)  → Promise<Array> fetch + validate
 *
 * EVENT KONTRAK (v0.3):
 *   "levelStart" → { brick, level }
 *   "tap"        → { brick, level, kind, ...detail }
 *   "win"        → { brick, level, taps, optimal }
 *   Brick yang opt-in emit di lifecycle points. Konsumen (replay,
 *   leaderboard, analytics) listen tanpa modifikasi brick.
 *
 * SEJARAH:
 *   v0.1 — engine sebagai template HTML, di-fork per brick (utang teknis).
 *   v0.2 — engine sebagai file .js terpisah, dipakai semua brick.
 *   v0.3 — event bus + level validator. Foundation untuk replay (F2),
 *          level-pack JSON (F3), leaderboard adapter (F5).
 *   v0.4 — modul i18n (ID ↔ EN) + auto lang toggle pojok kanan-atas +
 *          override prefers-reduced-motion. ~250 entri kamus untuk
 *          etalase + 6 brick + level label. Default "id".
 * ============================================================ */
(function (global) {
  "use strict";

  const Engine = {
    /* cycle — pola identik di Connector (CYCLE 7-state),
       Guardian (FILTER_CYCLE 3-state), Optimizer (slot palette). */
    cycle(arr, current) {
      return arr[(arr.indexOf(current) + 1) % arr.length];
    },

    /* rng — xorshift32, deterministik dari seed. Dipakai brick yang
       butuh random terprediksi (Flow State). Pure: same seed → same
       sequence. */
    rng(seed) {
      let s = seed >>> 0;
      if (s === 0) s = 1;
      return () => {
        s ^= s << 13; s >>>= 0;
        s ^= s >>> 17;
        s ^= s << 5;  s >>>= 0;
        return s / 0x100000000;
      };
    },

    /* loadAll — defensive parse. Localstorage corrupt → {} (silent
       OK karena alternatifnya brick mati di boot). */
    loadAll(key) {
      try { return JSON.parse(localStorage.getItem(key)) || {}; }
      catch { return {}; }
    },

    saveAll(key, data) {
      localStorage.setItem(key, JSON.stringify(data));
    },

    /* bumpStatus — toggle .bumped untuk re-trigger CSS animasi pop.
       Trik void offsetWidth memaksa reflow agar removal+addition
       dianggap perubahan oleh browser. */
    bumpStatus($el) {
      if (!$el) return;
      $el.classList.remove("bumped");
      void $el.offsetWidth;
      $el.classList.add("bumped");
    },

    /* maybeAutoWin — kalau level start dalam kondisi sudah menang
       (mis. Guardian L12 yang demand-nya match queue + filter OPEN),
       overlay muncul setelah jeda agar pemain sempat lihat puzzle.
       Aksiom 4: jeda eksplisit, bukan magic. */
    maybeAutoWin(isWinFn, showFn, delay) {
      if (typeof delay !== "number") delay = 900;
      if (isWinFn()) setTimeout(showFn, delay);
    },

    /* registerPWA — Aksiom 4: error eksplisit ke console.warn,
       tidak ditelan diam. Brick wajib menyediakan ./sw.js di
       folder yang sama dengan index.html-nya. */
    registerPWA(swPath) {
      if (!("serviceWorker" in navigator)) return;
      window.addEventListener("load", () => {
        navigator.serviceWorker.register(swPath).catch(err =>
          console.warn("SW registration failed:", err)
        );
      });
    }
  };

  /* ============================================================
   * v0.3 — EVENT BUS
   * Aksiom 3 di level fitur: satu mekanisme pub/sub, banyak konsumen.
   * Replay (F2), leaderboard (F5), analytics — semua duduk di sini
   * tanpa modifikasi brick. Listener error di-log, tidak crash emit
   * loop (Aksiom 4: gagal terlihat, tapi tidak menjatuhkan brick lain).
   * ============================================================ */
  const _listeners = Object.create(null);
  Engine.events = {
    on(name, fn) {
      (_listeners[name] = _listeners[name] || []).push(fn);
      return () => Engine.events.off(name, fn);
    },
    off(name, fn) {
      const arr = _listeners[name];
      if (!arr) return;
      const i = arr.indexOf(fn);
      if (i >= 0) arr.splice(i, 1);
    },
    emit(name, payload) {
      const arr = _listeners[name];
      if (!arr) return;
      for (const fn of arr.slice()) {
        try { fn(payload); }
        catch (e) { console.error("[Engine.events]", name, e); }
      }
    }
  };

  /* ============================================================
   * v0.3 — LEVEL VALIDATOR
   * Aksiom 4 di level data: salah field → throw eksplisit di boot,
   * bukan UI rusak diam. Schema sederhana karena 99% kebutuhan
   * brick = "field X harus bertipe Y". Predikat fungsi untuk kasus
   * khusus (range, enum).
   *
   * schema  = { field: "string"|"number"|"array"|"object"|"boolean"|fn }
   * cfg     = data level
   * ctx     = label opsional, mis. "flow-state.L3" — buat pesan error
   *
   * return  = cfg (kalau lulus). Throw Error kalau gagal.
   * ============================================================ */
  Engine.validateLevel = function (schema, cfg, ctx) {
    ctx = ctx || "level";
    if (!cfg || typeof cfg !== "object" || Array.isArray(cfg)) {
      throw new Error("[Engine.validateLevel] " + ctx + ": cfg bukan object");
    }
    for (const key in schema) {
      const expected = schema[key];
      const v = cfg[key];
      const got = v === null ? "null" : (Array.isArray(v) ? "array" : typeof v);
      if (typeof expected === "function") {
        if (!expected(v)) {
          throw new Error("[Engine.validateLevel] " + ctx + "." + key + ": gagal predikat");
        }
      } else if (expected === "array") {
        if (!Array.isArray(v)) {
          throw new Error("[Engine.validateLevel] " + ctx + "." + key + ": harus array, dapat " + got);
        }
      } else if (typeof v !== expected) {
        throw new Error("[Engine.validateLevel] " + ctx + "." + key + ": harus " + expected + ", dapat " + got);
      }
    }
    return cfg;
  };

  /* ============================================================
   * F3 — LEVEL LOADER
   * Aksiom 3: satu titik fetch+validate untuk semua brick.
   * Aksiom 4: gagal eksplisit (throw), tidak silent fallback.
   * Aksiom 1: tidak ada retry, tidak ada cache layer sendiri —
   *           SW per brick yang urus offline.
   * ============================================================
   *
   * Engine.loadLevels(path, schema, ctx?)
   *   path   = URL relatif, mis. "./levels.json"
   *   schema = { key: "number"|"string"|"array"|"object"|fn, ... }
   *   ctx    = prefix label untuk pesan error (opsional)
   *   return = Promise<Array> — array level yang sudah divalidasi
   * ============================================================ */
  Engine.loadLevels = function (path, schema, ctx) {
    return fetch(path)
      .then(function (res) {
        if (!res.ok) {
          throw new Error("[Engine.loadLevels] " + path + ": HTTP " + res.status);
        }
        return res.json();
      })
      .then(function (data) {
        if (!Array.isArray(data)) {
          throw new Error("[Engine.loadLevels] " + path + ": bukan array JSON");
        }
        var label = ctx || path;
        data.forEach(function (cfg, i) {
          Engine.validateLevel(schema, cfg, label + "[" + i + "]");
        });
        return data;
      });
  };

  /* ============================================================
   * v0.3 — RECORDER
   * Aksiom 3: satu mekanisme record+replay, dipakai semua brick.
   * Aksiom 1: serialize = JSON+btoa (base64url). Pack-bit ditunda
   *           sampai ada keluhan konkret tentang panjang URL.
   * Aksiom 4: decode gagal → [] eksplisit, tidak crash.
   * ============================================================
   *
   * API:
   *   Engine.recorder.start(brick)          → reset buffer + pasang listener
   *   Engine.recorder.stop()                → lepas listener
   *   Engine.recorder.serialize() → string  → base64url dari tap array
   *   Engine.recorder.decode(str) → array   → inverse serialize
   *   Engine.recorder.replay(taps, fn, delay=350)
   *                                         → jalankan fn(tap) per tap
   * ============================================================ */
  Engine.recorder = (function () {
    "use strict";
    var _buffer = [];
    var _unsub  = null;
    var _brick  = null;

    /* start — reset buffer, pasang listener ke event bus. */
    function start(brick) {
      stop();
      _brick  = brick;
      _buffer = [];
      _unsub  = Engine.events.on("tap", function (payload) {
        if (payload.brick !== _brick) return;
        _buffer.push(payload);
      });
    }

    /* stop — lepas listener. Dipanggil otomatis oleh start(). */
    function stop() {
      if (_unsub) { _unsub(); _unsub = null; }
    }

    /* serialize → base64url. URL-safe: +→- /→_ drop =. */
    function serialize() {
      var json = JSON.stringify(_buffer);
      return btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
    }

    /* decode — inverse serialize. Gagal → []. */
    function decode(str) {
      var b64    = str.replace(/-/g, "+").replace(/_/g, "/");
      var padded = b64 + "===".slice(0, (4 - b64.length % 4) % 4);
      try   { return JSON.parse(atob(padded)); }
      catch { return []; }
    }

    /* replay — jadwalkan applyFn(tap) per tap dengan jeda `delay` ms. */
    function replay(taps, applyFn, delay) {
      if (typeof delay !== "number") delay = 350;
      taps.forEach(function (tap, i) {
        setTimeout(function () { applyFn(tap); }, i * delay);
      });
    }

    return { start: start, stop: stop, serialize: serialize,
             decode: decode, replay: replay };
  }());

  /* ============================================================
   * v0.4 — I18N (ID ↔ EN) + LANG TOGGLE + REDUCED MOTION
   * Aksiom 3 (Single Source): satu kamus terjemahan, satu fungsi
   * pemilih bahasa. Brick tidak boleh punya kamus sendiri.
   * Aksiom 4 (Visibility): bahasa aktif tampak di DOM (atribut
   * <html lang>) + tombol toggle yang selalu kelihatan.
   * Aksiom 5 (Reversibility): brick boleh hapus pemakaian dengan
   * mengganti Engine.t/tt jadi return arg.
   *
   * API:
   *   Engine.lang                    → "id" | "en"
   *   Engine.setLang(code)           → simpan ke localStorage + apply DOM
   *   Engine.t(label)                → terjemahkan label level.
   *                                    string → coba I18N["level."+s], fallback s.
   *                                    {id,en} → ambil sesuai bahasa.
   *   Engine.tt(key, fallback)       → kunci kamus generik; fallback wajib.
   *   Engine.applyI18nToDOM(root?)   → render data-i18n & data-i18n-placeholder
   *   Engine.installLangToggle()     → inject tombol ID/EN di pojok kanan-atas
   *
   * Konvensi DOM:
   *   <span data-i18n="key">fallback ID</span>
   *   <input data-i18n-placeholder="key" placeholder="fallback ID" />
   * ============================================================ */
  const LANG_KEY = "zen:lang";
  const SUPPORTED = ["id", "en"];

  /* Kamus tunggal untuk seluruh seri. Tambahkan key di sini. */
  const I18N = {
    id: {
      "login.hint":         "masuk untuk menyimpan progres",
      "login.placeholder":  "nama kamu",
      "login.enter":        "Masuk",
      "action.howto":       "Cara main",
      "action.reset":       "Ulang",
      "action.logout":      "Keluar",
      "action.share":       "Salin replay",
      "help.title":         "Cara main",
      "help.goal":          "Tujuan",
      "help.rules":         "Aturan",
      "help.close":         "Mengerti",
      "overlay.level":      "Level",
      "overlay.done":       "Selesai",
      "overlay.optimal":    "optimal",
      "overlay.best":       "Rekor terbaikmu",
      "overlay.next":       "Lanjut",
      "overlay.restart":    "Ulangi dari awal",
      "overlay.retry":      "Ulang level",
      "overlay.share":      "Salin replay",
      "overlay.copied":     "Tersalin!",
      "chip.in":            "IN",
      "chip.out":           "OUT",
      "chip.actual":        "ACTUAL",
      "chip.expected":      "EXPECTED",

      "stat.taps":          "klik",
      "stat.slots":         "slot",
      "stat.slots_active":  "slot aktif",
      "stat.steps":         "langkah",
      "stat.suffix.slot":   "slot",

      "overlay.try_lower":  "Coba turunkan",

      "hint.fs.unreach":    "Puzzle ini di luar jangkauan kalkulator. Selesai itu cukup.",
      "hint.fs.perfect":    "Sempurna. Tidak ada jalur yang lebih pendek.",
      "hint.fs.near":       "Hampir optimal. Satu atau dua langkah bisa dipangkas.",
      "hint.fs.spin":       "Solusi tajam ada di sana — kamu masih berputar.",
      "hint.fs.scatter":    "Pikiran melompat-lompat. Coba rencanakan tiga langkah ke depan.",

      "hint.guard.perfect": "Sempurna. Tidak ada klik terbuang.",
      "hint.guard.near":    "Hampir minimum.",
      "hint.guard.ok":      "Bisa lebih ringkas.",
      "hint.guard.long":    "Coba jalur yang lebih pendek.",
      "hint.guard.untouched":"Sempurna. Tidak menyentuh = jawaban.",
      "hint.guard.greedy":  "Tahan godaan klik. Coba 0 klik.",

      "hint.conn.perfect":  "Sempurna. Tidak ada klik terbuang.",
      "hint.conn.near":     "Hampir minimum.",
      "hint.conn.ok":       "Bisa lebih ringkas.",
      "hint.conn.long":     "Coba jalur yang lebih pendek.",

      "hint.opt.perfect":   "Sempurna. Solusi seminimum mungkin.",
      "hint.opt.ok":        "Bagus. Masih bisa lebih ramping.",
      "hint.opt.long":      "Solusi terlalu banyak slot. Coba kombinasi lain.",

      "hint.ref.perfect":   "Sempurna. Refactor minimum.",
      "hint.ref.ok":        "Bagus. Masih bisa lebih ramping.",
      "hint.ref.long":      "Slot tersisa terlalu banyak. Coba urutan lain.",

      "lang.id":            "ID",
      "lang.en":            "EN",
      "lang.aria":          "Pilih bahasa",

      /* Etalase */
      "etalase.eyebrow":              "Zen Coder · Seri Brick by Brick",
      "etalase.h1.line1":             "Enam brick web kecil.",
      "etalase.h1.line2":             "Satu disiplin yang sama.",
      "etalase.lede1":                "Tiap brick adalah game web yang bisa dimainkan langsung di browser. Tanpa instalasi, tanpa akun, tanpa iklan. Di balik mekanika yang adiktif, tersembunyi satu prinsip strategi korporat — pemain belajar tanpa diajari.",
      "etalase.lede2":                "Vanilla HTML/CSS/JS. Nol dependency. Nol build step. Setiap baris bisa dijustifikasi keberadaannya.",
      "etalase.section.bricks":       "Enam Brick",
      "etalase.section.principles":   "Lima Prinsip",
      "etalase.brick.flow.desc":      "Sortir cairan antar tabung sampai tiap tabung satu warna. Disiplin membaca seluruh papan dulu — eksekusi setelah urutan jelas.",
      "etalase.brick.guardian.desc":  "Antrian item masuk pipeline; putar filter sampai tepat yang dibutuhkan tembus. Disiplin diam: kalau filter sudah benar, jangan disentuh.",
      "etalase.brick.connector.desc":"Tarik jalur dari sumber ke tujuan di grid. Tikungan punya biaya. Disiplin routing minimum — komunikasi yang rapi.",
      "etalase.brick.optimizer.desc":"Susun N slot operator dari palette sampai hasil = target. Disiplin memilih operator yang tepat, bukan menumpuk operator.",
      "etalase.brick.refactor.desc": "Pipeline sudah benar tapi terlalu panjang. Hapus slot yang tidak mengubah hasil. Disiplin merampingkan tanpa merusak.",
      "etalase.brick.tracer.desc":   "Pipeline yang outputnya beda dari yang dijanjikan. Satu slot bohong. Telusuri mundur, tuduh yang benar — disiplin debugging biner yang menyamar jadi puzzle deduksi.",
      "etalase.brick.world.flow":      "The Architect",
      "etalase.brick.world.guardian":  "The Guardian",
      "etalase.brick.world.connector": "The Connector",
      "etalase.brick.world.optimizer": "The Optimizer",
      "etalase.brick.world.refactor":  "The Refactorer",
      "etalase.brick.world.tracer":    "The Tracer",
      "etalase.brick.levels":          "level",
      "etalase.cta.play":              "Mainkan",
      "etalase.principle.1.title":     "Necessity",
      "etalase.principle.1.desc":      "Kalau bisa dihapus, hapus. Tiap baris harus bisa dijustifikasi.",
      "etalase.principle.2.title":     "Locality",
      "etalase.principle.2.desc":      "Efek harus terlihat di tempat penyebabnya. Tidak ada aksi jarak jauh.",
      "etalase.principle.3.title":     "Single Source",
      "etalase.principle.3.desc":      "Satu sumber kebenaran per topik. Jangan duplikasi pengetahuan.",
      "etalase.principle.4.title":     "Visibility",
      "etalase.principle.4.desc":      "Gagal eksplisit, bukan diam-diam. Status sistem harus terbaca.",
      "etalase.principle.5.title":     "Reversibility",
      "etalase.principle.5.desc":      "Setiap perubahan harus bisa dibatalkan. Aksi punya pintu mundur.",
      "etalase.footer.tagline":        "Vanilla web. Open source. MIT.",
      "etalase.quote":                "Patung itu sudah ada di dalam batu — tugasku hanya menghilangkan bagian yang bukan patung.",
      "etalase.quote.by":             "— Michelangelo (analogi Aksiom 1)",
      "etalase.link.philosophy":      "5 Aksiom",
      "etalase.link.roadmap":         "Roadmap",
      "etalase.link.template":        "Template",

      /* Tracer */
      "brick.tracer.title": "TRACER",
      "tracer.mode.trace":  "Telusuri",
      "tracer.mode.accuse": "Tuduh",
      "tracer.stat.traces": "telusur",
      "tracer.stat.accuses":"tuduh",
      "tracer.stat.steps":  "langkah",
      "tracer.slot.aria":   "Slot ",
      "tracer.help.goal":   "Pipeline ini mestinya menghasilkan EXPECTED. Tapi hasil sebenarnya beda — satu slot bohong soal nilainya. Temukan slot itu dengan paling sedikit langkah.",
      "tracer.help.rule1":  "Mode Telusuri: tap slot → keluar nilai aktual setelah slot itu. Bandingkan dengan nilai yang kamu hitung dari operator yang tertulis.",
      "tracer.help.rule2":  "Cocok? Bug ada di kanan. Beda? Bug ada di slot ini atau di kirinya.",
      "tracer.help.rule3":  "Mode Tuduh: tap slot → kamu klaim ini bug. Salah → shake, benar → menang.",
      "tracer.help.rule4":  "Skor = optimal ÷ jumlah langkah × 100%. Optimal = bisect (log₂ N + 1).",
      "tracer.hint.perfect":"Sempurna. Bisect murni.",
      "tracer.hint.good":   "Bagus. Bisa lebih sedikit.",
      "tracer.hint.try":    "Banyak langkah terbuang. Coba mulai dari tengah.",

      /* Level labels — key = "level."+labelString */
      "level.Pemanasan":      "Pemanasan",
      "level.Tiga Warna":     "Tiga Warna",
      "level.Empat Warna":    "Empat Warna",
      "level.Lima Warna":     "Lima Warna",
      "level.Padat":          "Padat",
      "level.Pesta":          "Pesta",
      "level.Master":         "Master",
      "level.Saring":         "Saring",
      "level.Tutup Kanan":    "Tutup Kanan",
      "level.Sumber Tunggal": "Sumber Tunggal",
      "level.Pintu Pertama":  "Pintu Pertama",
      "level.Tata Ulang":     "Tata Ulang",
      "level.Hubungkan":      "Hubungkan",
      "level.Cabang Pertama": "Cabang Pertama",
      "level.Berputar":       "Berputar",
      "level.Bercabang Empat":"Bercabang Empat",
      "level.Lurus Manis":    "Lurus Manis",
      "level.Kali Satu":      "Kali Satu",
      "level.Bersihkan":      "Bersihkan",
      "level.Tampak Penting": "Tampak Penting",
      "level.Inti":           "Inti",
      "level.Lima Rapi":      "Lima Rapi",
      "level.Bisect":         "Bisect",
      "level.Tiga Stage":     "Tiga Stage",
      "level.Cabang Empat":   "Cabang Empat",
      "level.Pohon Lima":     "Pohon Lima",
      "level.Enam Tahap":     "Enam Tahap",
      "level.Delapan Tahap":  "Delapan Tahap"
    },
    en: {
      "login.hint":         "log in to save progress",
      "login.placeholder":  "your name",
      "login.enter":        "Enter",
      "action.howto":       "How to play",
      "action.reset":       "Reset",
      "action.logout":      "Log out",
      "action.share":       "Copy replay",
      "help.title":         "How to play",
      "help.goal":          "Goal",
      "help.rules":         "Rules",
      "help.close":         "Got it",
      "overlay.level":      "Level",
      "overlay.done":       "Done",
      "overlay.optimal":    "optimal",
      "overlay.best":       "Your best",
      "overlay.next":       "Next",
      "overlay.restart":    "Restart",
      "overlay.retry":      "Retry level",
      "overlay.share":      "Copy replay",
      "overlay.copied":     "Copied!",
      "chip.in":            "IN",
      "chip.out":           "OUT",
      "chip.actual":        "ACTUAL",
      "chip.expected":      "EXPECTED",

      "stat.taps":          "taps",
      "stat.slots":         "slots",
      "stat.slots_active":  "active slots",
      "stat.steps":         "steps",
      "stat.suffix.slot":   "slots",

      "overlay.try_lower":  "Try lower",

      "hint.fs.unreach":    "This puzzle is beyond the calculator. Finishing is enough.",
      "hint.fs.perfect":    "Perfect. No shorter path exists.",
      "hint.fs.near":       "Near optimal. One or two steps could be trimmed.",
      "hint.fs.spin":       "The clean solution is out there — you are still spinning.",
      "hint.fs.scatter":    "Your thoughts are jumping. Try planning three steps ahead.",

      "hint.guard.perfect": "Perfect. No wasted clicks.",
      "hint.guard.near":    "Near minimum.",
      "hint.guard.ok":      "Could be tighter.",
      "hint.guard.long":    "Try a shorter route.",
      "hint.guard.untouched":"Perfect. Not touching = the answer.",
      "hint.guard.greedy":  "Resist the click. Try zero clicks.",

      "hint.conn.perfect":  "Perfect. No wasted clicks.",
      "hint.conn.near":     "Near minimum.",
      "hint.conn.ok":       "Could be tighter.",
      "hint.conn.long":     "Try a shorter route.",

      "hint.opt.perfect":   "Perfect. The smallest solution.",
      "hint.opt.ok":        "Good. Still room to trim.",
      "hint.opt.long":      "Too many slots. Try another mix.",

      "hint.ref.perfect":   "Perfect. Minimal refactor.",
      "hint.ref.ok":        "Good. Still room to trim.",
      "hint.ref.long":      "Too many slots remain. Try another order.",

      "lang.id":            "ID",
      "lang.en":            "EN",
      "lang.aria":          "Choose language",

      /* Etalase */
      "etalase.eyebrow":              "Zen Coder · Brick by Brick",
      "etalase.h1.line1":             "Six small web bricks.",
      "etalase.h1.line2":             "One shared discipline.",
      "etalase.lede1":                "Each brick is a web game playable straight in the browser. No install, no account, no ads. Behind the addictive mechanics hides a single corporate-strategy principle — players learn without being taught.",
      "etalase.lede2":                "Vanilla HTML/CSS/JS. Zero dependencies. Zero build step. Every line earns its place.",
      "etalase.section.bricks":       "Six Bricks",
      "etalase.section.principles":   "Five Principles",
      "etalase.brick.flow.desc":      "Sort liquids between tubes until each tube holds one color. The discipline of reading the whole board first — execute only after the order is clear.",
      "etalase.brick.guardian.desc":  "A queue feeds a pipeline; rotate filters until exactly the demanded items get through. The discipline of stillness: if the filter is right, do not touch it.",
      "etalase.brick.connector.desc":"Lay a path from source to sink on a small grid. Bends cost. The discipline of minimum routing — clean communication.",
      "etalase.brick.optimizer.desc":"Compose N operator slots from a palette so the result equals the target. The discipline of choosing the right operator instead of stacking them.",
      "etalase.brick.refactor.desc": "The pipeline is correct but too long. Remove slots that don't change the result. The discipline of trimming without breaking.",
      "etalase.brick.tracer.desc":   "A pipeline whose output differs from what was promised. One slot lies. Trace backwards, accuse the right one — binary-search debugging masquerading as a deduction puzzle.",
      "etalase.brick.world.flow":      "The Architect",
      "etalase.brick.world.guardian":  "The Guardian",
      "etalase.brick.world.connector": "The Connector",
      "etalase.brick.world.optimizer": "The Optimizer",
      "etalase.brick.world.refactor":  "The Refactorer",
      "etalase.brick.world.tracer":    "The Tracer",
      "etalase.brick.levels":          "levels",
      "etalase.cta.play":              "Play",
      "etalase.principle.1.title":     "Necessity",
      "etalase.principle.1.desc":      "If it can be deleted, delete it. Every line must justify its existence.",
      "etalase.principle.2.title":     "Locality",
      "etalase.principle.2.desc":      "Effects must be visible at their cause. No spooky action at a distance.",
      "etalase.principle.3.title":     "Single Source",
      "etalase.principle.3.desc":      "One source of truth per topic. Do not duplicate knowledge.",
      "etalase.principle.4.title":     "Visibility",
      "etalase.principle.4.desc":      "Fail loudly, not silently. System status must be readable.",
      "etalase.principle.5.title":     "Reversibility",
      "etalase.principle.5.desc":      "Every change must be undoable. Actions need an exit door.",
      "etalase.footer.tagline":        "Vanilla web. Open source. MIT.",
      "etalase.quote":                "The statue was already inside the stone — my job was just to remove what wasn't the statue.",
      "etalase.quote.by":             "— Michelangelo (Axiom 1 analogy)",
      "etalase.link.philosophy":      "5 Axioms",
      "etalase.link.roadmap":         "Roadmap",
      "etalase.link.template":        "Template",

      /* Tracer */
      "brick.tracer.title": "TRACER",
      "tracer.mode.trace":  "Trace",
      "tracer.mode.accuse": "Accuse",
      "tracer.stat.traces": "traced",
      "tracer.stat.accuses":"accused",
      "tracer.stat.steps":  "steps",
      "tracer.slot.aria":   "Slot ",
      "tracer.help.goal":   "This pipeline should produce EXPECTED. But the actual output is different — one slot is lying about its value. Find it in as few steps as possible.",
      "tracer.help.rule1":  "Trace mode: tap a slot → reveals the actual value after it. Compare with what you compute from the displayed operators.",
      "tracer.help.rule2":  "Matches? The bug is to the right. Differs? The bug is at this slot or to the left.",
      "tracer.help.rule3":  "Accuse mode: tap a slot → claim it is the buggy one. Wrong → shake, right → win.",
      "tracer.help.rule4":  "Score = optimal ÷ steps × 100%. Optimal = bisect (log₂ N + 1).",
      "tracer.hint.perfect":"Perfect. Pure bisect.",
      "tracer.hint.good":   "Good. Could be fewer steps.",
      "tracer.hint.try":    "Many wasted steps. Start from the middle.",

      /* Level labels */
      "level.Pemanasan":      "Warm-up",
      "level.Tiga Warna":     "Three Colors",
      "level.Empat Warna":    "Four Colors",
      "level.Lima Warna":     "Five Colors",
      "level.Padat":          "Dense",
      "level.Pesta":          "Party",
      "level.Master":         "Master",
      "level.Saring":         "Filter",
      "level.Tutup Kanan":    "Close the Right",
      "level.Sumber Tunggal": "Single Source",
      "level.Pintu Pertama":  "First Door",
      "level.Tata Ulang":     "Rearrange",
      "level.Hubungkan":      "Connect",
      "level.Cabang Pertama": "First Branch",
      "level.Berputar":       "Spin",
      "level.Bercabang Empat":"Four Branches",
      "level.Lurus Manis":    "Sweet Straight",
      "level.Kali Satu":      "Times One",
      "level.Bersihkan":      "Clean Up",
      "level.Tampak Penting": "Looks Important",
      "level.Inti":           "Core",
      "level.Lima Rapi":      "Tidy Five",
      "level.Bisect":         "Bisect",
      "level.Tiga Stage":     "Three Stages",
      "level.Cabang Empat":   "Four Branches",
      "level.Pohon Lima":     "Tree of Five",
      "level.Enam Tahap":     "Six Stages",
      "level.Delapan Tahap":  "Eight Stages"
    }
  };

  function _detectLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved && SUPPORTED.indexOf(saved) >= 0) return saved;
    } catch (_) { /* private mode etc. */ }
    return "id";
  }

  Engine.lang = _detectLang();

  Engine.setLang = function (code) {
    if (SUPPORTED.indexOf(code) < 0) return;
    Engine.lang = code;
    try { localStorage.setItem(LANG_KEY, code); } catch (_) {}
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("lang", code);
      Engine.applyI18nToDOM();
      _refreshLangToggle();
    }
    Engine.events.emit("langChange", { lang: code });
  };

  Engine.tt = function (key, fallback) {
    const dict = I18N[Engine.lang] || I18N.id;
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    return fallback != null ? fallback : key;
  };

  Engine.t = function (label) {
    if (label == null) return "";
    if (typeof label === "string") {
      return Engine.tt("level." + label, label);
    }
    if (typeof label === "object") {
      return label[Engine.lang] || label.id || label.en || String(label);
    }
    return String(label);
  };

  Engine.applyI18nToDOM = function (root) {
    if (typeof document === "undefined") return;
    root = root || document;
    const text = root.querySelectorAll("[data-i18n]");
    for (let i = 0; i < text.length; i++) {
      const el = text[i];
      const key = el.getAttribute("data-i18n");
      const fallback = el.getAttribute("data-i18n-fallback") || el.textContent;
      el.textContent = Engine.tt(key, fallback);
    }
    const ph = root.querySelectorAll("[data-i18n-placeholder]");
    for (let j = 0; j < ph.length; j++) {
      const el = ph[j];
      const key = el.getAttribute("data-i18n-placeholder");
      const fallback = el.getAttribute("placeholder") || "";
      el.setAttribute("placeholder", Engine.tt(key, fallback));
    }
    const aria = root.querySelectorAll("[data-i18n-aria]");
    for (let k = 0; k < aria.length; k++) {
      const el = aria[k];
      const key = el.getAttribute("data-i18n-aria");
      const fallback = el.getAttribute("aria-label") || "";
      el.setAttribute("aria-label", Engine.tt(key, fallback));
    }
  };

  let _toggleEl = null;
  function _refreshLangToggle() {
    if (!_toggleEl) return;
    const buttons = _toggleEl.querySelectorAll("button[data-lang]");
    for (let i = 0; i < buttons.length; i++) {
      const b = buttons[i];
      b.setAttribute("aria-pressed", b.dataset.lang === Engine.lang ? "true" : "false");
    }
  }

  Engine.installLangToggle = function () {
    if (typeof document === "undefined" || _toggleEl) return;
    const wrap = document.createElement("div");
    wrap.id = "lang-toggle";
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", Engine.tt("lang.aria", "Choose language"));
    wrap.style.cssText = [
      "position:fixed",
      "top:10px",
      "right:10px",
      "z-index:1000",
      "display:flex",
      "border:1px solid rgba(255,255,255,0.20)",
      "border-radius:999px",
      "overflow:hidden",
      "background:rgba(15,15,16,0.55)",
      "backdrop-filter:blur(6px)",
      "-webkit-backdrop-filter:blur(6px)"
    ].join(";");
    SUPPORTED.forEach(function (code) {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.lang = code;
      b.textContent = code.toUpperCase();
      b.setAttribute("aria-label",
        code === "id" ? "Bahasa Indonesia" : "English"
      );
      b.style.cssText = [
        "background:transparent",
        "color:rgba(255,255,255,0.55)",
        "border:none",
        "padding:6px 12px",
        "font:500 10px/1 -apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',sans-serif",
        "letter-spacing:0.18em",
        "cursor:pointer",
        "transition:background 0.18s ease, color 0.18s ease"
      ].join(";");
      b.addEventListener("click", function () { Engine.setLang(code); });
      b.addEventListener("focus", function () {
        b.style.outline = "2px solid #6ec1ff";
        b.style.outlineOffset = "2px";
      });
      b.addEventListener("blur", function () { b.style.outline = "none"; });
      wrap.appendChild(b);
    });
    document.body.appendChild(wrap);
    _toggleEl = wrap;
    /* Style aktif via attribute selector — inline supaya self-contained. */
    const style = document.createElement("style");
    style.textContent =
      "#lang-toggle button[aria-pressed='true']{background:rgba(255,255,255,1);color:#0f0f10;}" +
      "#lang-toggle button:hover{color:rgba(255,255,255,0.9);}" +
      "#lang-toggle button[aria-pressed='true']:hover{color:#0f0f10;}";
    document.head.appendChild(style);
    _refreshLangToggle();
  };

  /* Inject global reduced-motion override sebelum brick-CSS lain
     dimuat. Brick boleh override per-rule jika perlu. */
  function _injectGlobalA11yCSS() {
    if (typeof document === "undefined") return;
    if (document.getElementById("zen-a11y-css")) return;
    const s = document.createElement("style");
    s.id = "zen-a11y-css";
    s.textContent =
      "@media (prefers-reduced-motion: reduce){" +
        "*,*::before,*::after{" +
          "animation-duration:0.001ms !important;" +
          "animation-iteration-count:1 !important;" +
          "transition-duration:0.001ms !important;" +
          "scroll-behavior:auto !important;" +
        "}" +
      "}";
    document.head.appendChild(s);
  }

  /* Boot — set <html lang>, inject CSS, render i18n, pasang toggle. */
  if (typeof document !== "undefined") {
    const _boot = function () {
      document.documentElement.setAttribute("lang", Engine.lang);
      _injectGlobalA11yCSS();
      Engine.applyI18nToDOM();
      Engine.installLangToggle();
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", _boot, { once: true });
    } else {
      _boot();
    }
  }

  global.Engine = Engine;
})(typeof window !== "undefined" ? window : globalThis);
