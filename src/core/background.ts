import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { Theme } from '@/types';

/** Rain-soaked megacity skyline with layered neon towers and signal haze. */
export function createCyberpunkBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);
  const span = widthPx + GAME.WIDTH * 2;
  const stars = scene.add.graphics().setScrollFactor(0.02).setDepth(DEPTH.clouds - 2);
  stars.fillStyle(0x9fefff, 0.65);
  let seed = 31;
  for (let i = 0; i < 100; i++) {
    seed = (seed * 37 + 17) % 997;
    const x = (seed / 997) * span;
    seed = (seed * 37 + 17) % 997;
    stars.fillRect(x, (seed / 997) * GAME.HEIGHT * 0.55, i % 9 === 0 ? 2 : 1, 2);
  }
  const moon = scene.add.graphics().setScrollFactor(0.04).setDepth(DEPTH.hills - 1);
  moon.fillStyle(0xff3fbd, 0.16); moon.fillCircle(GAME.WIDTH - 190, 108, 74);
  moon.fillStyle(0xff4fca, 0.82); moon.fillCircle(GAME.WIDTH - 190, 108, 42);
  moon.fillStyle(theme.sky, 0.7); moon.fillRect(GAME.WIDTH - 240, 100, 100, 16);

  const far = scene.add.graphics().setScrollFactor(0.18).setDepth(DEPTH.hills);
  let building = 0;
  for (let x = -50; x < span; x += 38 + ((building * 17) % 35), building++) {
    const h = 80 + ((building * 47) % 170);
    const w = 24 + ((building * 11) % 26);
    far.fillStyle(building % 3 === 0 ? 0x21153b : 0x11182f, 1);
    far.fillRect(x, GAME.HEIGHT - h, w, h + 30);
    far.fillStyle(building % 2 === 0 ? 0x35f2ff : 0xff3fbd, 0.65);
    far.fillRect(x + 4, GAME.HEIGHT - h + 12, 2, h - 18);
    for (let wy = GAME.HEIGHT - h + 18; wy < GAME.HEIGHT - 12; wy += 17) {
      far.fillStyle((wy + building) % 3 === 0 ? 0xffd166 : 0x35f2ff, 0.55);
      far.fillRect(x + 10, wy, 4, 5);
      if (w > 34) far.fillRect(x + 20, wy, 4, 5);
    }
  }
  const near = scene.add.graphics().setScrollFactor(0.38).setDepth(DEPTH.hills + 1);
  for (let x = -20; x < span; x += 116) {
    const h = 90 + ((x * 7 + 3000) % 100);
    near.fillStyle(0x0b1023, 1); near.fillRect(x, GAME.HEIGHT - h, 76, h + 20);
    near.fillStyle(x % 2 === 0 ? 0xff3fbd : 0x35f2ff, 0.72);
    near.fillRect(x + 7, GAME.HEIGHT - h + 8, 62, 3);
    near.fillStyle(0x35f2ff, 0.22); near.fillRect(x + 12, GAME.HEIGHT - h + 22, 52, 28);
  }
  const haze = scene.add.graphics().setScrollFactor(0.08).setDepth(DEPTH.clouds);
  haze.fillStyle(0x35f2ff, 0.08);
  for (let x = -40; x < span; x += 280) haze.fillEllipse(x, GAME.HEIGHT * 0.55 + (x % 90), 260, 32);
}

/**
 * Cheap parallax backdrop: three layers of shapes at different scroll factors.
 * No textures, no assets. Swap in tile sprites if you want a richer look.
 */

/** Original moonlit fantasy backdrop for Level 1-1: stars, castle, forest, runes. */
export function createFantasyBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  const stars = scene.add.graphics().setScrollFactor(0.04).setDepth(DEPTH.clouds - 2);
  stars.fillStyle(0xffffff, 0.75);
  let seed = 11;
  const random = () => {
    seed = (seed * 37 + 17) % 101;
    return seed / 101;
  };
  const starWidth = widthPx * 0.1 + GAME.WIDTH;
  for (let i = 0; i < 90; i++) {
    const x = random() * starWidth;
    const y = random() * (GAME.HEIGHT * 0.62);
    stars.fillCircle(x, y, random() > 0.82 ? 1.6 : 0.8);
  }

  const moon = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.clouds - 1);
  moon.fillStyle(0xdbe7ff, 0.22);
  moon.fillCircle(GAME.WIDTH - 132, 86, 58);
  moon.fillStyle(0xeef4ff, 0.9);
  moon.fillCircle(GAME.WIDTH - 132, 86, 38);
  moon.fillStyle(theme.sky, 0.55);
  moon.fillCircle(GAME.WIDTH - 148, 76, 32);

  const farWidth = widthPx * 0.25 + GAME.WIDTH;
  const mountains = scene.add.graphics().setScrollFactor(0.22).setDepth(DEPTH.hills);
  mountains.fillStyle(theme.hillFar, 1);
  for (let x = -100; x < farWidth + 200; x += 220) {
    mountains.fillTriangle(x, GAME.HEIGHT - 4, x + 110, GAME.HEIGHT - 170, x + 220, GAME.HEIGHT - 4);
  }

  // Silhouetted castle towers + crenellations + banners.
  const castleWidth = widthPx * 0.35 + GAME.WIDTH;
  const castle = scene.add.graphics().setScrollFactor(0.32).setDepth(DEPTH.hills + 0.5);
  castle.fillStyle(0x101d2b, 1);
  for (let x = -40; x < castleWidth + 200; x += 320) {
    const baseY = GAME.HEIGHT - 46;
    castle.fillRect(x + 40, baseY - 76, 120, 76);
    castle.fillRect(x + 54, baseY - 108, 22, 32);
    castle.fillRect(x + 104, baseY - 108, 22, 32);
    for (let bx = x + 40; bx < x + 160; bx += 18) {
      castle.fillRect(bx, baseY - 82, 9, 7);
    }
    castle.fillStyle(theme.accent, 0.8);
    castle.fillTriangle(x + 76, baseY - 104, x + 88, baseY - 88, x + 64, baseY - 88);
    castle.fillStyle(0x101d2b, 1);
  }

  const forestWidth = widthPx * 0.45 + GAME.WIDTH;
  const forest = scene.add.graphics().setScrollFactor(0.45).setDepth(DEPTH.hills + 1);
  forest.fillStyle(theme.hillNear, 1);
  for (let x = 24; x < forestWidth + 200; x += 120) {
    const baseY = GAME.HEIGHT + 12;
    forest.fillRect(x + 12, baseY - 48, 8, 48);
    forest.fillStyle(0x143024, 1);
    forest.fillTriangle(x, baseY - 48, x + 16, baseY - 112, x + 32, baseY - 48);
    forest.fillTriangle(x + 4, baseY - 78, x + 16, baseY - 126, x + 28, baseY - 78);
    forest.fillStyle(theme.hillNear, 1);
  }

  // Faint rune motes / ember clouds instead of ordinary clouds.
  const clouds = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, 0.18);
  let cloudSeed = 3;
  const cloudWidth = widthPx * 0.1 + GAME.WIDTH;
  for (let x = 0; x < cloudWidth + 300; x += 280) {
    const y = 76 + ((cloudSeed = (cloudSeed * 7 + 5) % 11) / 11) * 90;
    clouds.fillEllipse(x, y, 120, 24);
    clouds.fillCircle(x + 30, y - 4, 18);
  }
}
/** Red-Green 16th Dec: victory sun, green hills, and bunting. */
export function createVictoryBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  const sun = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.hills - 1);
  sun.fillStyle(theme.accent, 0.14);
  sun.fillCircle(GAME.WIDTH - 150, 118, 96);
  sun.fillStyle(theme.accent, 0.92);
  sun.fillCircle(GAME.WIDTH - 150, 118, 54);
  sun.fillStyle(0xff7280, 0.6);
  sun.fillCircle(GAME.WIDTH - 166, 104, 20);

  const farWidth = widthPx * 0.25 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.25).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 1);
  for (let x = -100; x < farWidth + 200; x += 220) {
    far.fillEllipse(x, GAME.HEIGHT + 6, 380, 210);
  }

  const nearWidth = widthPx * 0.45 + GAME.WIDTH;
  const near = scene.add.graphics().setScrollFactor(0.45).setDepth(DEPTH.hills + 1);
  near.fillStyle(theme.hillNear, 1);
  for (let x = 0; x < nearWidth + 200; x += 260) {
    near.fillEllipse(x, GAME.HEIGHT + 24, 440, 220);
  }

  const cloudWidth = widthPx * 0.1 + GAME.WIDTH;
  const clouds = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, 0.8);
  let seed = 5;
  for (let x = 0; x < cloudWidth + 300; x += 280) {
    const y = 64 + ((seed = (seed * 7 + 3) % 11) / 11) * 96;
    clouds.fillEllipse(x, y, 150, 34);
    clouds.fillEllipse(x + 46, y - 12, 100, 28);
  }

  // Celebration bunting pinned to the camera.
  const flags = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.clouds + 1);
  flags.lineStyle(2, 0xe8f5e9, 0.55);
  flags.beginPath();
  flags.moveTo(0, 24);
  flags.lineTo(GAME.WIDTH, 40);
  flags.strokePath();
  for (let x = 18, i = 0; x < GAME.WIDTH; x += 46, i++) {
    const y = 24 + (x / GAME.WIDTH) * 16;
    flags.fillStyle(i % 2 === 0 ? theme.accent : 0xf6fbff, 0.9);
    flags.fillTriangle(x, y, x + 18, y + 2, x + 9, y + 20);
  }
}

/** Crystal Cavern: stalactites, violet rock walls, and glowing crystal clusters. */
export function createCaveBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Deep cave wall.
  const farWidth = widthPx * 0.2 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.2).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 1);
  for (let x = -80; x < farWidth + 200; x += 170) {
    far.fillEllipse(x, GAME.HEIGHT * 0.58, 320, 420);
  }

  // Hanging stalactites, pinned to the camera.
  const ceiling = scene.add.graphics().setScrollFactor(0.12).setDepth(DEPTH.hills + 1);
  ceiling.fillStyle(theme.hillNear, 1);
  let seed = 7;
  const random = () => {
    seed = (seed * 29 + 13) % 97;
    return seed / 97;
  };
  for (let x = -20; x < GAME.WIDTH + 40; x += 46) {
    const depth = 26 + random() * 78;
    ceiling.fillTriangle(x, 0, x + 26, 0, x + 12, depth);
  }

  // Crystal clusters along the cave floor.
  const crystals = scene.add.graphics().setScrollFactor(0.45).setDepth(DEPTH.hills + 2);
  let crystalSeed = 11;
  const crystalRand = () => {
    crystalSeed = (crystalSeed * 37 + 5) % 101;
    return crystalSeed / 101;
  };
  const nearWidth = widthPx * 0.45 + GAME.WIDTH;
  for (let x = 0; x < nearWidth + 200; x += 150) {
    const baseY = GAME.HEIGHT - 8;
    const height = 40 + crystalRand() * 52;
    for (let i = 0; i < 3; i++) {
      const cx = x + i * 16;
      const ch = height * (0.55 + crystalRand() * 0.6);
      crystals.fillStyle(i === 1 ? theme.accent : theme.hillNear, 1);
      crystals.fillTriangle(cx - 9, baseY, cx + 9, baseY, cx, baseY - ch);
    }
    crystals.fillStyle(theme.accent, 1);
    crystals.fillCircle(x + 16, baseY - height * 0.6, 2);
  }

  // Drifting glow motes.
  const motes = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds);
  motes.fillStyle(theme.cloud, 0.5);
  let moteSeed = 3;
  const moteWidth = widthPx * 0.1 + GAME.WIDTH;
  for (let i = 0; i < 70; i++) {
    moteSeed = (moteSeed * 41 + 7) % 103;
    const x = (moteSeed / 103) * moteWidth;
    moteSeed = (moteSeed * 41 + 7) % 103;
    const y = (moteSeed / 103) * GAME.HEIGHT;
    motes.fillCircle(x, y, i % 7 === 0 ? 1.8 : 1);
  }
}

/** Volcano Peak: glowing horizon, dark cone, ash clouds, and embers. */
export function createInfernoBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Lava glow on the horizon.
  const glow = scene.add.graphics().setScrollFactor(0.15).setDepth(DEPTH.hills - 1);
  glow.fillStyle(theme.accent, 0.12);
  glow.fillEllipse(GAME.WIDTH * 0.5, GAME.HEIGHT * 0.86, GAME.WIDTH * 1.7, 240);
  glow.fillStyle(0xffb03a, 0.08);
  glow.fillEllipse(GAME.WIDTH * 0.62, GAME.HEIGHT * 0.88, GAME.WIDTH * 1.1, 150);

  // Volcano cones on the horizon.
  const farWidth = widthPx * 0.2 + GAME.WIDTH;
  const volcano = scene.add.graphics().setScrollFactor(0.2).setDepth(DEPTH.hills);
  volcano.fillStyle(theme.hillFar, 1);
  for (let x = -120; x < farWidth + 240; x += 300) {
    volcano.fillTriangle(x, GAME.HEIGHT - 10, x + 150, GAME.HEIGHT - 210, x + 320, GAME.HEIGHT - 10);
    volcano.fillStyle(theme.accent, 0.8);
    volcano.fillRect(x + 136, GAME.HEIGHT - 214, 30, 5);
    volcano.fillStyle(theme.hillFar, 1);
  }

  // Jagged near ridges.
  const nearWidth = widthPx * 0.45 + GAME.WIDTH;
  const ridge = scene.add.graphics().setScrollFactor(0.45).setDepth(DEPTH.hills + 1);
  ridge.fillStyle(theme.hillNear, 1);
  for (let x = -60; x < nearWidth + 200; x += 130) {
    ridge.fillTriangle(x, GAME.HEIGHT + 8, x + 46, GAME.HEIGHT - 68, x + 96, GAME.HEIGHT + 8);
    ridge.fillTriangle(x + 52, GAME.HEIGHT + 8, x + 96, GAME.HEIGHT - 104, x + 144, GAME.HEIGHT + 8);
  }

  // Ash clouds.
  const clouds = scene.add.graphics().setScrollFactor(0.08).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, 0.55);
  let seed = 9;
  const cloudWidth = widthPx * 0.08 + GAME.WIDTH;
  for (let x = 0; x < cloudWidth + 320; x += 240) {
    const y = 48 + ((seed = (seed * 7 + 5) % 13) / 13) * 90;
    clouds.fillEllipse(x, y, 170, 30);
    clouds.fillEllipse(x + 54, y - 12, 110, 26);
  }

  // Rising embers.
  const embers = scene.add.graphics().setScrollFactor(0.3).setDepth(DEPTH.clouds + 1);
  embers.fillStyle(theme.accent, 0.9);
  let emberSeed = 5;
  const emberWidth = widthPx * 0.3 + GAME.WIDTH;
  for (let i = 0; i < 80; i++) {
    emberSeed = (emberSeed * 43 + 11) % 107;
    const x = (emberSeed / 107) * emberWidth;
    emberSeed = (emberSeed * 43 + 11) % 107;
    const y = GAME.HEIGHT * 0.3 + (emberSeed / 107) * GAME.HEIGHT * 0.6;
    embers.fillCircle(x, y, i % 9 === 0 ? 1.8 : 1);
  }
}

export function createBackground(scene: Phaser.Scene, theme: Theme, widthPx: number): void {
  scene.cameras.main.setBackgroundColor(theme.sky);

  // Sun / moon, pinned to the camera.
  const sun = scene.add
    .graphics()
    .setScrollFactor(0)
    .setDepth(DEPTH.hills - 1);
  sun.fillStyle(0xffffff, 0.18);
  sun.fillCircle(GAME.WIDTH - 150, 110, 80);
  sun.fillStyle(0xffffff, 0.3);
  sun.fillCircle(GAME.WIDTH - 150, 110, 52);

  const farWidth = widthPx * 0.25 + GAME.WIDTH;
  const far = scene.add.graphics().setScrollFactor(0.25).setDepth(DEPTH.hills);
  far.fillStyle(theme.hillFar, 1);
  for (let x = -80; x < farWidth + 200; x += 180) {
    far.fillEllipse(x, GAME.HEIGHT - 6, 340, 220);
  }

  const nearWidth = widthPx * 0.45 + GAME.WIDTH;
  const near = scene.add
    .graphics()
    .setScrollFactor(0.45)
    .setDepth(DEPTH.hills + 1);
  near.fillStyle(theme.hillNear, 1);
  for (let x = 40; x < nearWidth + 200; x += 240) {
    near.fillEllipse(x, GAME.HEIGHT + 18, 420, 210);
  }

  const cloudWidth = widthPx * 0.1 + GAME.WIDTH;
  const clouds = scene.add.graphics().setScrollFactor(0.1).setDepth(DEPTH.clouds);
  clouds.fillStyle(theme.cloud, 0.75);
  let seed = 3;
  for (let x = 0; x < cloudWidth + 300; x += 260) {
    const y = 70 + ((seed = (seed * 7 + 5) % 11) / 11) * 110;
    clouds.fillEllipse(x, y, 150, 34);
    clouds.fillEllipse(x + 50, y - 12, 100, 30);
  }
}
