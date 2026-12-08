import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Water hazard tile.
 *
 * It looks like a pool and behaves like a bottomless pit: no collision, but
 * overlapping it kills the player. `surface` picks the brighter top tile so a
 * multi-row pool still has a readable waterline.
 */
export class Water extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;

  constructor(scene: GameScene, x: number, y: number, surface = false) {
    super(scene, x, y, surface ? TEX.waterTop : TEX.water);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.hazards);

    // The whole tile is deadly, including the visible surface.
    this.body.setSize(32, 32);
    scene.groups.hazards.add(this);

    // A slow shimmer, phase-shifted per column, keeps large pools alive.
    const phase = (Math.round(x / 32) % 4) * 140;
    scene.tweens.add({
      targets: this,
      alpha: { from: 0.82, to: 1 },
      duration: 900 + phase,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
