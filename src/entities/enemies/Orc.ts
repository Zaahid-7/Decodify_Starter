import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Orc — original mythical-villain patrol enemy.
 *
 * Same stomp + patrol rules as Walker; slower, heavier, and shorter-strided.
 * Art key `orc` is a two-frame 32×32 strip; animation key `orc-walk`.
 */
export class Orc extends Enemy {
  private dir = -1;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, 'orc', 0);
    this.body.setSize(25, 27);
    this.body.setOffset(3, 5);
    this.speed = 44;
    this.points = 150;
    this.setTint(0xffffff);

    this.play('orc-walk');
    scene.groups.enemies.add(this);
  }

  protected tick(_time: number, _delta: number): void {
    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;

    // Careful mythical villains: don't leap ledges; just patrol solid ground.
    const level = (this.scene as GameScene).level;
    if (level) {
      const aheadX = this.x + this.dir * (this.body.halfWidth + 5);
      const footY = this.body.bottom + 4;
      if (!level.isSolidAt(aheadX, footY)) this.dir *= -1;
    }

    this.setVelocityX(this.dir * this.speed);
    this.setFlipX(this.dir > 0); // art faces left by default; flip when moving right
  }
}
