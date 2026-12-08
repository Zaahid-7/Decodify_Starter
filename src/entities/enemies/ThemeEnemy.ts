import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A configurable patrol enemy used by the themed levels.
 *
 * Behaviour matches `Walker` (turn at walls and ledges) but the art, speed,
 * points, body box, and optional hop are data, so each theme can ship its own
 * creature without duplicating the patrol logic.
 */
export interface ThemeEnemyOptions {
  /** Two-frame 32×32 strip. */
  texture: string;
  /** Animation key registered in `src/core/animations.ts`. */
  animation: string;
  speed: number;
  points: number;
  bodyWidth: number;
  bodyHeight: number;
  bodyOffsetX: number;
  bodyOffsetY: number;
  /** Optional upward impulse applied whenever the enemy is on the floor. */
  hopVelocity?: number;
}

export class ThemeEnemy extends Enemy {
  private dir = -1;
  private readonly options: ThemeEnemyOptions;

  constructor(scene: GameScene, x: number, y: number, options: ThemeEnemyOptions) {
    super(scene, x, y, options.texture, 0);
    this.options = options;

    this.body.setSize(options.bodyWidth, options.bodyHeight);
    this.body.setOffset(options.bodyOffsetX, options.bodyOffsetY);
    this.speed = options.speed;
    this.points = options.points;

    this.play(options.animation);
    scene.groups.enemies.add(this);
  }

  protected tick(_time: number, _delta: number): void {
    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;

    // Only ledge-check while grounded; a hopping enemy would otherwise flip
    // direction every frame in mid-air.
    const level = (this.scene as GameScene).level;
    if (level && this.body.blocked.down) {
      const aheadX = this.x + this.dir * (this.body.halfWidth + 5);
      const footY = this.body.bottom + 4;
      if (!level.isSolidAt(aheadX, footY)) this.dir *= -1;
    }

    this.setVelocityX(this.dir * this.speed);
    this.setFlipX(this.dir > 0);

    if (this.options.hopVelocity && this.body.blocked.down) {
      this.setVelocityY(-this.options.hopVelocity);
    }
  }
}
