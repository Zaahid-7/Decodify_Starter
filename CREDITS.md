# Credits

## Code

- Decodify starter kit (Phaser 3 + TypeScript + Vite) with original additions.
- **Splitling** mechanic, procedural art, synthesized SFX, levels 1-3 / 1-4,
  tests, and docs added for this hackathon submission. No third-party runtime
  code added.

## Art

- All in-game art in this submission is **generated procedurally**; nothing
  external was copied or licensed.
- **Brick Hero** (`public/assets/lego-hero.png`): original Lego-style minifig
  hero, 8-frame 32×32 strip, generated procedurally; not official LEGO art.
  Registered as `lego-hero`; default `PLAYER_SPEC.texture`.
- **Knight Hero** (`public/assets/knight-hero.png`): original armored knight,
  8-frame 32×32 strip, generated procedurally; registered `knight-hero`;
  Level `1-1` uses per-level `heroTexture`.
- **Orc** (`public/assets/orc.png`): original mythical-villain patrol enemy,
  2-frame 32×32 strip, generated procedurally; registered `enemy.orc`.
- **Fantasy** theme + `createFantasyBackground`: original moonlit castle /
  forest / spring-spire backdrop; no external art.
- Existing `public/assets/` demo PNGs ship with the starter; untouched.
- _Add your own art below with source URL + license._

## Audio

- Sound effects are synthesized in code (`src/core/sfx.ts`); no audio files.
- _Add your own audio below with source URL + license._

## Fonts

- No webfonts; system UI fonts plus the in-game font already used.

## AI

- No AI services are called. The optional `src/ai/client.ts` seam is unused;
  no keys, no network, no generated content shipped.
