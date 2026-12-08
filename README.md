# Decodify: Decode December Online Preliminary Starter

Decodify is a 2D Phaser 3 + TypeScript platformer starter kit for the **Decode December: Online Preliminary Hackathon** (5 hours, top 50 teams qualify for the Onsite Final).

Two levels, three lives, coins, stompable enemies, springs, moving platforms, NPCs with dialogue, a level validator, and a live physics tuning panel already work out of the box. Every feature is either JSON data or a small module you can extend.

## Prerequisites and quickstart

Install **Node 22.12+ LTS** before the hackathon starts (`node -v` to verify).

```bash
npm install
npm run dev
```

On Windows PowerShell, if `npm` fails with a script execution policy error, run `npm.cmd` (or use Command Prompt or Git Bash). Open the printed URL, press Enter twice, and play.

## Keep the name

The game must remain named **Decodify** across the title screen, browser tab (`index.html`), this README heading, and `package.json`. Change the levels, hero, story, mechanics, art, and audio, but keep the name so judging compares every team against the same baseline.

## Controls

| Action | Keys |
| :--- | :--- |
| Move | `A` / `D` or Left / Right |
| Jump | `Space`, `W`, `Z`, or Up |
| Double jump | Press jump again in mid-air (levels `1-2`, `1-3`, `1-4`) |
| Dash | `Shift` or `X` (levels `1-3` and `1-4`, after meeting the NPC) |
| Shoot arrow | `J` |
| Pause | `Esc` or `P` |
| Restart level | `R` |
| Unlock all levels (Level Select) | `U` |
| Tuning panel | `~` (backtick) |
| Mute / unmute sound | `M` |
| Erase saved progress | `R` twice on the title screen |

Touch devices get on-screen controls automatically. Sound effects are synthesized in code (no audio files); extra music is [Challenge 11](docs/CHALLENGES.md#challenge-11--give-it-a-voice).

## Hackathon rules and judging

- **Time and cutoff:** 5 hours. The top 50 teams qualify for the Onsite Final.
- **AI coding assistants:** Cursor, Copilot, Claude, Codex, and similar tools are allowed. Test and understand every change you submit.
- **Originality rule:** Copying tutorial examples from [docs/CHALLENGES.md](docs/CHALLENGES.md) (`Bouncer`, `Gem`, `npc.keeper`) unchanged only meets the minimum `R3`/`R4` baseline. High Creativity scores require original mechanics, enemies, level design, or visual identity.
- **Deliverables:** Your GitHub repository (or project folder), a **2 to 5 minute demo or explanatory video** showing your changes and gameplay, and a short change summary in your README (plus offline AI proof if you implement the AI track; a live URL is optional).

### Scoring rubric (100% Base + Up to 15% Bonus)

| Criterion | Weight | What judges look for |
| :--- | :---: | :--- |
| Gameplay and Fun | 30% | Playable, readable, fair progression, enjoyable for a first-time player |
| Technical Execution | 25% | Clean data-driven code, zero console errors, passes `npm run check` |
| Creativity and Identity | 25% | Original mechanics, enemies, level ideas, art, or theme |
| Craft and Polish | 20% | Controls, visual readability, juice, feedback, audio |
| AI Integration (Optional Bonus) | Up to +15% | Runtime AI feature (dialogue, levels, cast) with graceful offline fallback |

A strong non-AI game competes at full 100% weight. If you add AI, the game must still boot and finish with the AI gateway switched off.

## What is in the box

- **1-1 "First Steps"** and **1-2 "The Toolkit"**, plus `_template.json` for new levels.
- **1-3 "Splitting Slimes"** and **1-4 "Volcano Peak"**, teaching the original **Splitling** mechanic and the bird-shooting finale.
- **Four themed levels**: Enchanted Night, Red-Green 16th Dec, Crystal Cavern, and Volcano Inferno, each with its own procedural blocks, backdrop, and enemies.
- **Hazard and traversal variety**: lethal water pits, vertical moving lifts, and crumbling bridges that return after a short delay.
- **Level 2 double jump** and **Volcano Inferno bird shooting**: press `J` to fire arrows at ember birds for +5 coins.
- **Procedural canvas art** in `src/core/textures.ts`, original **Brick Hero** + **Knight Hero** + **Orc** PNG art, plus ready-to-load PNG examples in `public/assets/`.
- **Live tuning panel** (`~`) to adjust gravity, jump height, and acceleration during play.
- **Level validator** (`npm run validate`) checking ragged maps, unknown legend characters, spawns inside walls, and missing goals.
- **Unit and E2E tests** via Vitest and Playwright (`tests/`).
- **Optional AI seam** in `src/ai/client.ts` (`ask`, `askJson`, `askLines`, `25 s` timeout) wired through Vite's `/llm` dev proxy for FreeLLMAPI or any OpenAI-compatible `/v1` endpoint. Read [docs/AI.md](docs/AI.md) before using it.

## Change summary (this submission)

### Original mechanic — `Splitling`, a recursive splitting slime

A teal patrol slime. A **size-N** Splitling (`"size": 1 | 2 | 3`, default 3)
walks, turns at walls and ledges, and when stomped:

- **size 3 →** bursts into **two size-2** Splitlings,
- **size 2 →** bursts into **two size-1** Splitlings,
- **size 1 →** pops for good.

Children hop apart and patrol in opposite directions. Chain-stomp quickly; one
size-3 can fan out into four size-1s. Non-stomp contact hurts like any other
enemy. Scoring scales with size (`50 × size` per stomp); existing stomp physics,
particles, camera shake and sound are reused. Original `Splitling` class, art,
events, recursion tests.

- `enemy.splitling` registered in `src/content/index.ts`; level JSON:
  `{ "type": "enemy.splitling", "x": 12, "y": 14, "size": 3 }`.
- Optional `"texture"` (32×32 preloaded key); generated `splitling` art is the
  fallback; children inherit it.
- **Event-bus HUD flourish:** `SPLITS n`, pulse + toast on splits;
  `splitling:split` / `splitling:defeated`.
- **Sound:** synthesized guarded SFX (`src/core/sfx.ts`): coin, stomp, split,
  pop, hurt, spring, jump, complete; no files / network; `M` mute persists;
  no-ops safely when audio is unavailable. `M` / sound scaffolding was already
  present; this README documents it.
- **What changed here:** `enemy.splitling` registration, optional `texture`,
  `entityType`, unit + E2E tests, README + docs, [CREDITS.md](CREDITS.md).

### Levels

- **1-3 "Splitting Slimes"** (victory): teaching level with size-1/2/3
  Splitlings, safe pits, coins; NPC **Moss**; hint.
- **1-4 "Volcano Peak"** (inferno): a 100-tile, three-layer finale. One-way
  aerial trails sit above basalt platforms and wide gap jumps, with a dense
  spike canyon below. Seven springs launch you toward four sine-wave **birds**
  (shoot them with `J` for +5 coins each), while goblins, orcs, imps, and
  Splitlings patrol the middle. Moving and crumbling bridges cover the widest
  gaps.
- **1-2 "The Toolkit"** enables `doubleJump`, with a high coin arc that rewards
  the second mid-air jump.
- `src/levels/worlds.ts` includes 1-3 / 1-4 alongside 1-1 / 1-2. Starter
  levels are unchanged. Progression, `U` unlock-all, `1-9` quick play, bests,
  restarts work unchanged. `src/levels/world1/_template.json` still available.

### Assets and credits

No external or licensed third-party assets were added; art remains original
procedural/generated work, sound synthesized in code, no new fonts. Original
**Brick Hero** Lego-style PNG hero `public/assets/lego-hero.png`, 8×32×32,
registered `lego-hero`, selected in `PLAYER_SPEC`. Pre-existing
`public/assets/` PNG examples untouched. Credits ledger:
[CREDITS.md](CREDITS.md).

**Drop-in art (add files under `public/` any time):** `public/assets/foo.png`
is served as `assets/foo.png`. Preload a *new* key in `PreloadScene`, then
point code at it; generated art stays as fallback. Replace `Splitling` art by
passing `"texture": "my-splitling"` (32×32) or editing `drawSplitling` /
renaming its `makeCanvas(..., TEX.splitling, ...)` call. Replace hero art with
an 8-frame 256×32 strip + `PLAYER_SPEC.texture`; NPC art via `"texture"`
(32×32); enemy/tile/goal keys are in [docs/ASSETS.md](docs/ASSETS.md).
Sampled sound can hook the shared event bus; mute shares `toggleMuted()`.
Record source + license for anything added.

### Offline AI

No AI runtime feature is wired; the optional OpenAI-compatible seam in
`src/ai/client.ts` stays unused and requires no key. The game boots, plays and
finishes end-to-end with any AI gateway off; nothing in the new work touches
the network. No `.env.local`, no hardcoded keys.

### Verification

`npm run check` (identity, secret scan, `validate`, `typecheck`, `test`,
`build`); `npm run validate`; unit tests incl. `splitting`; Playwright E2E:
boot + movement, completion + unlocks + next level, Splitling recursion
(size 3 → two size 2 → four size 1 → pops), levels 1-3 / 1-4 + HUD + zero
console/page errors; restarts, pause, `R`, `U`, `M`, offline checks.

## Project map

```text
src/
  main.ts                 Phaser config + scene list
  types.ts                shared, Phaser-free data types
  ai/client.ts            optional OpenAI-compatible client (unused by default)
  config/                 game size, depth, physics tuning, themes
  core/                   event bus, entity registry, procedural art, animations
  content/                hero spec + custom entity registrations
  data/legend.ts          map character -> tile kind rules
  entities/               Player, Enemy, Walker, Coin, Npc, Goal, MovingPlatform
  levels/                 worlds.ts + world1/*.json
  scenes/                 Boot, Title, LevelSelect, Game, HUD, Pause, Result
  systems/                input, save, run state, level builder
  ui/                     Button, TuningPanel, TouchControls
  utils/                  math, level validation
public/
  assets/                 custom character PNGs
  audio/                  optional sound files (Challenge 11)
scripts/
  validate-levels.ts      level JSON validator
  verify-submission.ts    one-command pre-submission check (npm run check)
docs/                     CHALLENGES.md, CHARACTERS.md, AI.md, EXTENDING.md, LEVEL_FORMAT.md, TUNING.md, ASSETS.md, Decodify_Problem_Statement.pdf
```

## Common tasks

| I want to... | Do this |
| :--- | :--- |
| Draw a character | Put art in `public/assets/`, load in `PreloadScene`, point a texture key at it |
| Change the hero's look | Draw a 256x32 sheet and point `PLAYER_SPEC.texture` at it |
| Change how the hero moves | Subclass `Player` and return it from `createPlayer` |
| Add an NPC | Add `"type": "npc.keeper"` in level JSON, or register a type in `src/content/index.ts` |
| Add an enemy | Copy `Walker`, change `tick()`, register in `src/content/index.ts` |
| Add a level | Copy `_template.json`, import and add it in `src/levels/worlds.ts` |
| Change physics feel | Press `~` and tune live, then copy values into `src/config/physics.ts` |
| Add sound | Follow [CHALLENGES.md](docs/CHALLENGES.md#challenge-11--give-it-a-voice) |
| Add runtime AI (Bonus) | Follow [docs/AI.md](docs/AI.md) |

## Scripts and submission check

Run `npm run check` before submitting. It verifies that the `Decodify` name is intact, checks `src/` for hardcoded API keys, and runs `validate`, `typecheck`, `test`, and `build`.

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Start Vite dev server with hot reload |
| `npm run check` | Run Decodify identity check, secret scan, `validate`, `typecheck`, `test`, and `build` |
| `npm run build` | Type-check and build static files into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run Vitest unit tests |
| `npm run test:e2e` | Run Playwright smoke test (`npx playwright install chromium` once) |
| `npm run validate` | Validate every level JSON |
| `npm run format` | Run Prettier across the project |

## Deploying (optional)

`vite.config.ts` sets `base: './'`, so `dist/` works on Vercel, Netlify, or GitHub Pages. Never commit `.env.local` or put real provider keys in `VITE_` variables.

## Note for organizers and judges

Read [docs/Decodify_Problem_Statement.pdf](docs/Decodify_Problem_Statement.pdf) and [docs/CHALLENGES.md](docs/CHALLENGES.md) before kickoff. On Level Select, press **`U`** to unlock every level in a team's build immediately so you can reach custom levels in seconds.
