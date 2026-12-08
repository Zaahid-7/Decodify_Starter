import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { TUNING } from '@/config/physics';
import { playSfx } from '@/core/sfx';
import { Arrow } from '@/entities/Arrow';
import { input } from '@/systems/InputManager';
import { approach } from '@/utils/math';
import type { PlayerSpec } from '@/content/player';
import type { GameScene } from '@/scenes/GameScene';

export const PLAYER_ANIM = {
  idle: 'player-idle',
  run: 'player-run',
  jump: 'player-jump',
  fall: 'player-fall',
  hurt: 'player-hurt',
} as const;

/**
 * The reference character controller.
 *
 * The feel comes from four things working together:
 *   1. acceleration toward a target speed (not instant velocity)
 *   2. a variable-height jump (release early to cut the jump)
 *   3. coyote time (jump shortly after leaving a ledge)
 *   4. a jump buffer (press slightly before landing)
 *
 * All numbers live in src/config/physics.ts and are live-editable with `~`.
 *
 * Want your own hero? Subclass this in src/content/player.ts and override
 * `update()` — see docs/EXTENDING.md.
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  readonly spec: PlayerSpec;
  dead = false;

  private coyote = 0;
  private buffer = 0;
  private jumpCutDone = true;
  private invulnUntil = 0;
  private facing = 1;
  private airJumpAvailable = true;
  private readonly doubleJumpEnabled: boolean;
  private dashUnlocked = false;
  private dashingUntil = 0;
  private dashReadyAt = 0;
  private nextShotAt = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, spec: PlayerSpec, doubleJumpEnabled = false) {
    super(scene, x, y, spec.texture, spec.anims.idle[0] ?? 0);
    this.spec = spec;
    this.doubleJumpEnabled = doubleJumpEnabled;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(DEPTH.player);
    this.body.setSize(spec.body.width, spec.body.height);
    this.body.setOffset(spec.body.offsetX, spec.body.offsetY);
    this.body.setCollideWorldBounds(false);
    this.play(PLAYER_ANIM.idle);
  }

  /** Facing direction: 1 = right, -1 = left. */
  get direction(): number {
    return this.facing;
  }

  isInvulnerable(time: number): boolean {
    return time < this.invulnUntil;
  }

  override update(time: number, delta: number): void {
    if (this.dead) return;

    const dt = Math.min(delta, 40) / 1000;
    const onGround = this.body.blocked.down;
    if (onGround) this.airJumpAvailable = true;

    // Terminal velocity is enforced here so the tuning panel can change it.
    this.body.setMaxVelocity(Math.max(TUNING.maxRun * 2.2, 820), TUNING.maxFall);

    // --- coyote time + jump buffer -------------------------------------
    this.coyote = onGround ? TUNING.coyoteMs : Math.max(0, this.coyote - delta);
    if (input.consumeJump()) this.buffer = TUNING.jumpBufferMs;
    else this.buffer = Math.max(0, this.buffer - delta);

    if (input.consumeDash() && this.dashUnlocked && time >= this.dashReadyAt) {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0) || this.facing;
      this.facing = dir;
      this.setFlipX(dir < 0).setTint(0x35f2ff);
      this.body.setAllowGravity(false);
      this.body.setVelocity(dir * 820, 0);
      this.dashingUntil = time + 270;
      this.dashReadyAt = time + 760;
    }
    if (this.dashingUntil > 0 && time >= this.dashingUntil) {
      this.dashingUntil = 0;
      this.body.setAllowGravity(true);
      this.clearTint();
    }
    if (this.dashingUntil > time) {
      this.setAlpha(this.isInvulnerable(time) ? 0.65 : 1);
      return;
    }

    // --- horizontal movement -------------------------------------------
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const target = dir * TUNING.maxRun;
    const accel = onGround ? (dir !== 0 ? TUNING.runAccel : TUNING.runDecel) : TUNING.airAccel;
    this.body.setVelocityX(approach(this.body.velocity.x, target, accel * dt));

    if (dir !== 0) {
      this.facing = dir;
      this.setFlipX(dir < 0);
    }

    // --- jump ------------------------------------------------------------
    // A grounded jump wins. If there is no coyote time left, the subclass gets
    // a chance to spend the press on an air jump instead.
    if (this.buffer > 0) {
      if (this.coyote > 0) {
        this.body.setVelocityY(-TUNING.jumpVelocity);
        this.buffer = 0;
        this.coyote = 0;
        this.jumpCutDone = false;
        playSfx('jump');
      } else if (this.tryAirJump()) {
        this.buffer = 0;
        this.jumpCutDone = false;
        playSfx('jump');
      }
    }

    // Release early => shorter hop. Only cut once per jump.
    if (!input.jumpHeld && !this.jumpCutDone && this.body.velocity.y < 0) {
      this.body.setVelocityY(this.body.velocity.y * TUNING.jumpCut);
      this.jumpCutDone = true;
    }

    // --- shooting --------------------------------------------------------
    if (input.consumeShoot() && time >= this.nextShotAt) this.shoot(time);

    // --- animation -------------------------------------------------------
    const vx = Math.abs(this.body.velocity.x);
    if (!onGround) {
      this.play(this.body.velocity.y < 0 ? PLAYER_ANIM.jump : PLAYER_ANIM.fall, true);
    } else if (vx > 18) {
      this.play(PLAYER_ANIM.run, true);
    } else {
      this.play(PLAYER_ANIM.idle, true);
    }

    // --- invulnerability blink -------------------------------------------
    this.setAlpha(this.isInvulnerable(time) ? 0.45 + 0.25 * Math.sin(time / 55) : 1);
  }

  /** A stomp bounce. Refills the jump so chaining feels good. */
  bounce(strength = TUNING.stompBounce): void {
    this.body.setVelocityY(-strength);
    this.jumpCutDone = true;
    this.airJumpAvailable = true;
  }

  /**
   * Spend one of the level's extra mid-air jumps, if it has any.
   *
   * `doubleJump: true` in a level JSON gives the hero one extra jump; the
   * base behaviour (no air jumps) is unchanged for every other level. Subclasses
   * can still override this and call `super.tryAirJump()` to extend it.
   */
  protected tryAirJump(): boolean {
    if (!this.doubleJumpEnabled || !this.airJumpAvailable) return false;
    this.airJumpAvailable = false;
    this.body.setVelocityY(-TUNING.jumpVelocity * 0.92);
    return true;
  }

  unlockDash(): void {
    this.dashUnlocked = true;
  }

  springBounce(): void {
    this.body.setVelocityY(-TUNING.springVelocity);
    this.jumpCutDone = false;
    this.airJumpAvailable = true;
  }

  /** Fire an arrow in the direction the hero is facing. */
  private shoot(time: number): void {
    const scene = this.scene as GameScene;
    if (!scene.groups?.arrows) return;

    this.nextShotAt = time + 260;
    new Arrow(scene, this.x + this.facing * 16, this.y - 4, this.facing);
    playSfx('shoot');
  }

  /**
   * Take a hit. Returns false when still invulnerable (nothing happened).
   */
  hurt(fromX: number, time: number): boolean {
    if (this.dead || this.isInvulnerable(time)) return false;

    this.invulnUntil = time + TUNING.invulnMs;
    const away = this.x < fromX ? -1 : 1;
    this.body.setVelocity(away * TUNING.knockbackX, -TUNING.knockbackY);
    this.play(PLAYER_ANIM.hurt, true);

    this.setTint(0xff8a8a);
    this.scene.time.delayedCall(150, () => this.clearTint());
    return true;
  }

  /** Death animation. The scene decides when to restart. */
  kill(): void {
    if (this.dead) return;
    this.dead = true;
    this.body.checkCollision.none = true;
    this.body.setVelocity(0, -260);
    this.body.setAllowGravity(true);
    this.play(PLAYER_ANIM.hurt, true);
    this.setTint(0xff6b6b);
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: this.y - 48,
      duration: 550,
      delay: 120,
    });
  }
}
