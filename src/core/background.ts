import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import type { Theme } from '@/types';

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
