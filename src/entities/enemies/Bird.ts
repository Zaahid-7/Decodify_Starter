import { Enemy } from '@/entities/Enemy';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/** How far a bird drifts left/right from where it spawned, in px. */
const ROAM = 88;
/** Vertical sine amplitude, in px. */
const BOB = 26;
/** How quickly the bird chases the sine target. Higher = snappier. */
const BOB_TRACKING = 5;

/**
 * A flying inferno bird.
 *
 * Gravity is disabled, so it floats. It drifts horizontally and tracks a sine
 * wave up and down around its spawn point, which makes a lazy, readable flight
 * path that is fun to lead with an arrow.
 *
 * Birds are worth no stomp score — the reward comes from shooting them (the
 * game scene awards +5 coins on an arrow hit).
 */
export class Bird extends Enemy {
  private readonly homeX: number;
  private readonly homeY: number;
  private readonly phase: number;
  private dir = -1;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.bird, 0);
    this.homeX = x;
    this.homeY = y;
    this.phase = (x * 0.017) % (Math.PI * 2);

    this.speed = 58;
    this.points = 0;

    // Join the physics group *before* body config: a Physics Group applies its
    // own defaults (including allowGravity: true) when a body is added.
    scene.groups.enemies.add(this);

    this.body.setAllowGravity(false);
    this.body.setSize(26, 16);
    this.body.setOffset(3, 10);
    this.play('bird-fly');
  }

  protected tick(time: number): void {
    // Bounce off walls and turn around at the edge of the patrol range.
    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;
    if (this.x < this.homeX - ROAM) this.dir = 1;
    if (this.x > this.homeX + ROAM) this.dir = -1;

    this.setVelocityX(this.dir * this.speed);
    this.setFlipX(this.dir < 0);

    // Track a sine wave instead of integrating velocity, so wind or a collision
    // never knocks the bird permanently out of its flight lane.
    const targetY = this.homeY + Math.sin(time / 460 + this.phase) * BOB;
    this.setVelocityY((targetY - this.y) * BOB_TRACKING);
  }
}
