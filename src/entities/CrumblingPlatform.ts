import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export interface CrumblingPlatformOptions {
  /** Seconds until the platform returns. `0` (default) means gone for good. */
  respawn?: number;
}

type PlatformState = 'idle' | 'crumbling' | 'gone';

/**
 * A fragile bridge.
 *
 * The player lands on it, it shakes for a moment, then fades out and drops its
 * body. With `respawn` set it rebuilds itself after a few seconds, so a level
 * that uses one as a required route cannot soft-lock.
 *
 * It only collides from above (like a one-way tile), which also means the
 * collider callback only fires when the player actually steps on it.
 */
export class CrumblingPlatform extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;

  private phase: PlatformState = 'idle';
  private readonly respawnMs: number;
  private readonly home: { x: number; y: number };

  constructor(scene: GameScene, x: number, y: number, options: CrumblingPlatformOptions = {}) {
    super(scene, x, y, TEX.crumble);
    this.home = { x, y };
    this.respawnMs = Math.max(0, options.respawn ?? 0) * 1000;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.platforms);

    // Join the physics group *before* body config, exactly like MovingPlatform:
    // a Physics Group applies its own defaults when a body is added.
    scene.groups.platforms.add(this);

    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(96, 18);
    this.body.setOffset(0, 3);
    this.body.checkCollision.down = false;
    this.body.checkCollision.left = false;
    this.body.checkCollision.right = false;
  }

  /** Called by GameScene's player/platform collider. Safe to call repeatedly. */
  stepOn(): void {
    if (this.phase !== 'idle') return;

    this.phase = 'crumbling';
    this.setTint(0xffd2a8);
    this.scene.tweens.add({
      targets: this,
      angle: { from: -2, to: 2 },
      duration: 55,
      yoyo: true,
      repeat: 4,
      ease: 'Sine.easeInOut',
      onComplete: () => this.setAngle(0),
    });

    // Long enough to walk a 3-tile bridge, short enough to feel fragile.
    this.scene.time.delayedCall(600, () => this.vanish());
  }

  private vanish(): void {
    if (this.phase === 'gone') return;

    this.phase = 'gone';
    this.body.enable = false;
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 170,
      ease: 'Quad.easeIn',
      onComplete: () => this.setVisible(false),
    });

    if (this.respawnMs > 0) {
      this.scene.time.delayedCall(this.respawnMs, () => this.restore());
    }
  }

  private restore(): void {
    this.setVisible(true);
    this.setAlpha(1);
    this.setAngle(0);
    this.clearTint();
    this.setPosition(this.home.x, this.home.y);
    this.body.reset(this.home.x, this.home.y);
    this.body.enable = true;
    this.phase = 'idle';
  }
}
