import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import {
  clampSplitlingSize,
  SPLITLING_MAX_SIZE,
  SPLITLING_MIN_SIZE,
  splitChildSizes,
} from '@/entities/enemies/splitting';
import type { GameScene } from '@/scenes/GameScene';

export {
  clampSplitlingSize,
  SPLITLING_MAX_SIZE,
  SPLITLING_MIN_SIZE,
  splitChildSizes,
} from '@/entities/enemies/splitting';

/**
 * Splitling — a recursive splitting slime.
 *
 * A size-N Splitling (N = 1..3) patrols like a Walker. Stomping it does not
 * kill it outright: if N > 1 it bursts into two size-(N-1) Splitlings which
 * hop apart; stomping a size-1 Splitling pops it for good.
 *
 * Original mechanic for Decodify. Registered as `enemy.splitling`; place it in
 * any level JSON, optionally with `"size": 1 | 2 | 3` (default 3).
 */

export class Splitling extends Enemy {
  /** Stable discriminator (constructor names are minified in production). */
  readonly entityType = 'enemy.splitling';

  /** Which generation this slime is: 1 (smallest) .. 3 (largest). */
  readonly size: number;

  /** Texture key; falls back to the generated `splitling` art when unavailable. */
  readonly textureKey: string;

  private dir = -1;

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    size = SPLITLING_MAX_SIZE,
    dir = -1,
    textureKey?: string,
  ) {
    const requested = textureKey && scene.textures.exists(textureKey) ? textureKey : TEX.splitling;
    super(scene, x, y, requested, 0);
    this.textureKey = requested;
    this.size = clampSplitlingSize(size);
    this.dir = dir < 0 ? -1 : 1;

    // Slightly smaller body for smaller slimes; art keeps the full 32x32 frame.
    const bodyW = 16 + 4 * this.size; // size1=20 size2=24 size3=28
    const bodyH = 18 + 4 * this.size; // size1=22 size2=26 size3=30
    this.body.setSize(bodyW, bodyH);
    this.body.setOffset((32 - bodyW) / 2, (32 - bodyH) / 2 + 2);

    // Smaller slimes scurry; bigger ones lumber. Points scale with effort.
    this.speed = 84 - 12 * this.size; // size1=72 size2=60 size3=48
    this.points = 50 * this.size;

    // Tint by generation so size reads at a glance.
    const tints: Record<number, number> = {
      1: 0x7ef2d0, // mint
      2: 0x34d399, // emerald
      3: 0x1f9d76, // deep teal
    };
    this.setTint(tints[this.size] ?? 0x34d399);

    scene.groups.enemies.add(this);
  }

  /** True when stomping this slime would split it instead of popping it. */
  get willSplit(): boolean {
    return splitChildSizes(this.size).length > 0;
  }

  protected tick(_time: number, _delta: number): void {
    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;

    // Same ledge check as Walker: no floor ahead -> turn around.
    const level = (this.scene as GameScene).level;
    if (level) {
      const aheadX = this.x + this.dir * (this.body.halfWidth + 4);
      const footY = this.body.bottom + 4;
      if (!level.isSolidAt(aheadX, footY)) this.dir *= -1;
    }

    this.setVelocityX(this.dir * this.speed);
    this.setFlipX(this.dir > 0);
  }

  override kill(): void {
    if (!this.alive) return;

    const childSizes = splitChildSizes(this.size);
    const x = this.x;
    const y = this.y;

    // ---- size 1: pop for good --------------------------------------------
    if (childSizes.length === 0) {
      super.kill(); // base squash + fade
      bus.emit('splitling:defeated', { size: this.size, x, y });
      return;
    }

    // ---- size 2/3: burst into two smaller slimes --------------------------
    this.alive = false;
    this.body.checkCollision.none = true;
    this.body.setVelocity(0, 0);
    this.body.setAllowGravity(false);

    const scene = this.scene as GameScene;
    const childSize = childSizes[0] ?? SPLITLING_MIN_SIZE;
    const spread = Math.max(5, this.body.halfWidth * 0.45);

    for (let i = 0; i < childSizes.length; i++) {
      const side = i === 0 ? -1 : 1;
      const child = new Splitling(
        scene,
        x + side * spread,
        y + 1,
        childSize,
        side, // first child patrols left, second right
        this.textureKey,
      );
      child.setVelocityY(-150); // little pop apart; patrol takes over
    }

    bus.emit('splitling:split', { fromSize: this.size, toSize: childSize, x, y });

    // Burst squash + fade, then remove.
    scene.tweens.killTweensOf(this);
    scene.tweens.add({
      targets: this,
      scaleX: 1.35,
      scaleY: 0.12,
      alpha: 0,
      duration: 150,
      onComplete: () => this.destroy(),
    });
  }
}
