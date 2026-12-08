import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

const ARROW_SPEED = 640;
const ARROW_LIFETIME_MS = 1500;

/**
 * A single player arrow.
 *
 * It flies flat (no gravity), lives for a moment, and is removed when it hits
 * a solid tile or a bird. Arrows live in their own physics group so the game
 * scene can wire up collisions once, not per shot.
 */
export class Arrow extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  constructor(scene: GameScene, x: number, y: number, direction: number) {
    super(scene, x, y, TEX.arrow);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.effects - 1);

    this.body.setAllowGravity(false);
    this.body.setSize(16, 6);
    this.body.setOffset(2, 1);
    this.setFlipX(direction < 0);

    // Join the group before setting velocity: a Physics Group applies its
    // defaults (including velocityX/Y = 0) when a body is added.
    scene.groups.arrows.add(this);
    this.setVelocityX(direction * ARROW_SPEED);

    scene.time.delayedCall(ARROW_LIFETIME_MS, () => {
      if (this.active) this.destroy();
    });
  }
}
