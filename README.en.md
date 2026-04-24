# Zen Coder — Brick by Brick

> Six tiny web bricks. One shared discipline.

Six browser mini-games (Flow State, Guardian, Connector, Optimizer, Refactor, Tracer) that each teach **one corporate-strategy principle through pure mechanics** — no tutorials, no walls of text. Vanilla HTML/CSS/JS, **zero dependencies, zero build step**.

The project is written in Bahasa Indonesia. A built-in `ID | EN` toggle (top-right of every page) flips the entire UI to English at runtime.

---

## What's inside

| # | Brick          | Hidden lesson                                  | Levels |
|---|----------------|------------------------------------------------|--------|
| 1 | **Flow State** | Read dependencies before you act               | 7      |
| 2 | **Guardian**   | Filter before you collect                      | 5      |
| 3 | **Connector**  | Minimum-routing communication                  | 5      |
| 4 | **Optimizer**  | The right operator beats hard work             | 5      |
| 5 | **Refactor**   | Remove what doesn't change the result          | 6      |
| 6 | **Tracer**     | Debugging is binary search                     | 6      |

Each brick is a self-contained PWA (installable, works offline) under `bricks/<name>/`.

A shared, intentionally-thin `engine/` provides only what at least 2 bricks needed: an event bus, a level loader + validator, deterministic RNG, a recorder, an `i18n` module (ID ↔ EN), and a small set of CSS tokens.

---

## Run it

```bash
python3 -m http.server 8000
# open http://localhost:8000/etalase/
```

Or any static file server. Nothing to install.

---

## The 5 Axioms (the whole point)

Everything in this repo — engine, levels, docs, folder names — is tested against:

1. **Necessity** — if it can be deleted, delete it.
2. **Locality** — effects must be visible at the cause.
3. **Single Source** — one source of truth per topic. No duplication.
4. **Visibility** — fail loudly, not silently.
5. **Reversibility** — every change must be undoable.

Full text in `docs/PHILOSOPHY.md` (Bahasa Indonesia).

---

## What's intentionally absent

Accounts · login · public leaderboards · ads · IAP · frameworks · bundlers · transpilers · long tutorials · push notifications · achievement spam.

Justification for each absence is in `docs/PHILOSOPHY.md` under Axiom 1.

---

## Tests

Open `engine/engine.test.html` in any browser. Native, no framework, green/red.

---

## License

MIT.
