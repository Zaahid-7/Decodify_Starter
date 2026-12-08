import Phaser from 'phaser';
import { TEX } from '@/core/textures';
import type { PlayerSpec } from '@/content/player';

/**
 * Animation definitions, built from the player spec so that swapping the hero
 * sheet is a data change rather than a code change.
 */
export const HERO_ANIMATION_KEYS = [
  'player-idle',
  'player-run',
  'player-jump',
  'player-fall',
  'player-hurt',
] as const;

/** Point the shared hero animations at another 8-frame spritesheet. */
export function applyHeroAnimations(scene: Phaser.Scene, spec: PlayerSpec): void {
  for (const key of HERO_ANIMATION_KEYS) {
    if (scene.anims.exists(key)) scene.anims.remove(key);
  }
  registerAnimations(scene, spec);
}

export function registerAnimations(scene: Phaser.Scene, spec: PlayerSpec): void {
  const frames = (indices: number[]) => indices.map((frame) => ({ key: spec.texture, frame }));

  create(scene, 'player-idle', frames(spec.anims.idle), 3, -1);
  create(scene, 'player-run', frames(spec.anims.run), spec.runFrameRate, -1);
  create(scene, 'player-jump', frames(spec.anims.jump), 1, 0);
  create(scene, 'player-fall', frames(spec.anims.fall), 1, 0);
  create(scene, 'player-hurt', frames(spec.anims.hurt), 1, 0);

  create(
    scene,
    'walker-walk',
    [
      { key: TEX.walker, frame: 0 },
      { key: TEX.walker, frame: 1 },
    ],
    6,
    -1,
  );

  create(
    scene,
    'orc-walk',
    [
      { key: 'orc', frame: 0 },
      { key: 'orc', frame: 1 },
    ],
    7,
    -1,
  );

  create(
    scene,
    'goblin-walk',
    [
      { key: TEX.goblin, frame: 0 },
      { key: TEX.goblin, frame: 1 },
    ],
    7,
    -1,
  );

  create(
    scene,
    'crystal-walk',
    [
      { key: TEX.crystalCrawler, frame: 0 },
      { key: TEX.crystalCrawler, frame: 1 },
    ],
    6,
    -1,
  );

  create(scene, 'goblin-cyber-walk', [
    { key: TEX.goblinCyber, frame: 0 },
    { key: TEX.goblinCyber, frame: 1 },
  ], 7, -1);
  create(scene, 'crystal-cyber-walk', [
    { key: TEX.crystalCrawlerCyber, frame: 0 },
    { key: TEX.crystalCrawlerCyber, frame: 1 },
  ], 6, -1);

  create(
    scene,
    'imp-walk',
    [
      { key: TEX.emberImp, frame: 0 },
      { key: TEX.emberImp, frame: 1 },
    ],
    8,
    -1,
  );

  create(
    scene,
    'bird-fly',
    [
      { key: TEX.bird, frame: 0 },
      { key: TEX.bird, frame: 1 },
    ],
    9,
    -1,
  );
}

function create(
  scene: Phaser.Scene,
  key: string,
  frames: Phaser.Types.Animations.AnimationFrame[],
  frameRate: number,
  repeat: number,
): void {
  if (scene.anims.exists(key)) return;
  scene.anims.create({ key, frames, frameRate, repeat });
}
