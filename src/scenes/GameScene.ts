import Phaser from 'phaser';
import { DEPTH, GAME, SCENES } from '@/config/game';
import { TUNING } from '@/config/physics';
import { resolveTheme } from '@/config/theme';
import {
  createBackground,
  createCaveBackground,
  createFantasyBackground,
  createInfernoBackground,
  createVictoryBackground,
  createCyberpunkBackground,
} from '@/core/background';
import { bus } from '@/core/EventBus';
import { playSfx, toggleMuted } from '@/core/sfx';
import { TEX } from '@/core/textures';
import { createPlayer } from '@/content/player';
import type { Arrow } from '@/entities/Arrow';
import type { Coin } from '@/entities/Coin';
import { Checkpoint } from '@/entities/Checkpoint';
import { CrumblingPlatform } from '@/entities/CrumblingPlatform';
import type { Enemy } from '@/entities/Enemy';
import { Bird } from '@/entities/enemies/Bird';
import { Splitling } from '@/entities/enemies/Splitling';
import type { MovingPlatform } from '@/entities/MovingPlatform';
import type { Npc } from '@/entities/Npc';
import type { Player } from '@/entities/Player';
import type { Spring } from '@/entities/Spring';
import { getLevel, nextLevel } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { input } from '@/systems/InputManager';
import { LevelManager } from '@/systems/LevelManager';
import { save } from '@/systems/SaveManager';
import { TuningPanel } from '@/ui/TuningPanel';
import type { LevelDef, RunResult } from '@/types';

export interface WorldGroups {
  coins: Phaser.Physics.Arcade.Group;
  arrows: Phaser.Physics.Arcade.Group;
  enemies: Phaser.Physics.Arcade.Group;
  npcs: Phaser.Physics.Arcade.StaticGroup;
  springs: Phaser.Physics.Arcade.StaticGroup;
  hazards: Phaser.Physics.Arcade.StaticGroup;
  platforms: Phaser.Physics.Arcade.Group;
  checkpoints: Phaser.Physics.Arcade.StaticGroup;
}

interface GameSceneData {
  levelId?: string;
  checkpointPosition?: { x: number; y: number };
  /** Render a non-interactive level behind the level-select screen. */
  preview?: boolean;
}

/**
 * The level scene: builds the world, owns the player, and resolves every
 * interaction (collect, stomp, hurt, bounce, finish).
 *
 * Deliberately flat — you can read it top to bottom. Systems live in
 * `src/systems` so this file stays about *rules*, not plumbing.
 */
export class GameScene extends Phaser.Scene {
  groups!: WorldGroups;
  level!: LevelManager;
  player!: Player;
  levelDef!: LevelDef;

  private finished = false;
  private dying = false;
  private preview = false;
  private tuning?: TuningPanel;
  /** Last-seen platform positions, so we can compute their per-frame motion. */
  private platformPrev = new Map<MovingPlatform, { x: number; y: number }>();
  private checkpointPosition?: { x: number; y: number };

  constructor() {
    super(SCENES.GAME);
  }

  create(data: GameSceneData): void {
    const levelId = data.levelId ?? gameState.currentLevelId;
    const def = getLevel(levelId);
    if (!def) {
      this.scene.start(SCENES.LEVEL_SELECT);
      return;
    }

    this.levelDef = def;
    this.preview = Boolean(data.preview);
    this.finished = false;
    this.dying = false;
    this.platformPrev.clear();
    this.checkpointPosition = data.checkpointPosition;
    // A preview must not touch the live run state (coins/lives/level id).
    if (!this.preview) gameState.startLevel(def.id);
    input.clearTransient();

    this.physics.world.gravity.y = TUNING.gravity;

    const theme = resolveTheme(def.theme);
    const widthPx = (def.map[0]?.length ?? 0) * GAME.TILE_SIZE;
    switch (def.theme) {
      case 'cyberpunk':
        createCyberpunkBackground(this, theme, widthPx);
        break;
      case 'fantasy':
        createFantasyBackground(this, theme, widthPx);
        break;
      case 'victory':
        createVictoryBackground(this, theme, widthPx);
        break;
      case 'cave':
        createCaveBackground(this, theme, widthPx);
        break;
      case 'inferno':
        createInfernoBackground(this, theme, widthPx);
        break;
      default:
        createBackground(this, theme, widthPx);
    }

    this.groups = {
      coins: this.physics.add.group({ allowGravity: false }),
      arrows: this.physics.add.group({ allowGravity: false }),
      enemies: this.physics.add.group(),
      npcs: this.physics.add.staticGroup(),
      springs: this.physics.add.staticGroup(),
      hazards: this.physics.add.staticGroup(),
      platforms: this.physics.add.group({ allowGravity: false }),
      checkpoints: this.physics.add.staticGroup(),
    };

    this.level = new LevelManager(this, def);
    this.level.build();

    const spawn = this.checkpointPosition ?? this.level.tileToWorld(def.playerStart.x, def.playerStart.y);
    // `1-3` has always been the double-jump level; the JSON flag lets any
    // other level opt in too.
    const doubleJump = def.doubleJump === true || def.id === '1-3';
    this.player = createPlayer(this, spawn.x, spawn.y, def.heroTexture, doubleJump);

    this.setupCamera();
    this.setupCollisions();

    if (!this.preview) {
      // HUD is a parallel scene so it never scrolls or fades with the camera.
      this.scene.launch(SCENES.HUD, { levelId: def.id });
      this.scene.bringToTop(SCENES.HUD);

      bus.emit('level:started', {
        levelId: def.id,
        name: def.name,
        hint: def.hint,
        lives: gameState.lives,
        coins: gameState.coins,
        score: gameState.score,
      });

      this.bindKeys();
    }

    this.events.once('shutdown', () => {
      if (!this.preview) this.scene.stop(SCENES.HUD);
      this.tuning?.destroy();
      this.tuning = undefined;
    });
  }

  override update(time: number, delta: number): void {
    if (!this.level || !this.player) return;

    // Live-tunable gravity.
    this.physics.world.gravity.y = TUNING.gravity;

    if (this.finished || this.dying) return;

    // The preview keeps enemies and physics alive, but the player stays idle
    // and ignores level-select key presses.
    if (!this.preview) {
      this.player.update(time, delta);
      this.carryRiders();
      if (this.player.y > this.level.heightPx + 120) this.killPlayer();
    }
  }

  /* ------------------------------------------------------------- setup */

  private setupCamera(): void {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.level.widthPx, Math.max(this.level.heightPx, GAME.HEIGHT));
    cam.startFollow(this.player, true, 0.14, 0.14);
    cam.setDeadzone(150, 90);
    cam.fadeIn(220, 0, 0, 0);
  }

  private setupCollisions(): void {
    this.physics.add.collider(this.player, this.level.solids);
    this.physics.add.collider(this.player, this.level.oneways);
    this.physics.add.collider(this.player, this.groups.platforms, (_player, object) => {
      // Crumbling platforms only collide from above, so reaching this callback
      // means the player actually stepped on the bridge.
      if (!this.preview && object instanceof CrumblingPlatform) object.stepOn();
    });

    this.physics.add.collider(this.groups.enemies, this.level.solids);
    this.physics.add.collider(this.groups.enemies, this.level.oneways);
    this.physics.add.collider(this.groups.enemies, this.groups.platforms);
    // Enemies pass through each other instead of blocking: their hitboxes only
    // interact with the map, the player, and arrows. Patrol turns come from
    // walls/ledges, so no enemy-vs-enemy overlap callback is needed.

    // Arrows stop at solid ground and platforms; a bird hit is handled below.
    this.physics.add.collider(this.groups.arrows, this.level.solids, (arrow) => {
      (arrow as Arrow).destroy();
    });
    this.physics.add.collider(this.groups.arrows, this.groups.platforms, (arrow) => {
      (arrow as Arrow).destroy();
    });
    this.physics.add.overlap(this.groups.arrows, this.groups.enemies, (arrow, enemy) => {
      if (enemy instanceof Bird) this.handleBirdHit(arrow as Arrow, enemy);
    });

    // Preview: scenery and patrols only — no pickups, damage, dialogue,
    // springs, or goal triggers.
    if (this.preview) return;

    this.physics.add.overlap(this.player, this.groups.coins, (_p, object) => {
      this.handleCoin(object as Coin);
    });

    this.physics.add.overlap(this.player, this.groups.enemies, (_p, object) => {
      this.handleEnemy(object as Enemy);
    });

    this.physics.add.overlap(this.player, this.groups.hazards, () => {
      this.killPlayer();
    });

    this.physics.add.overlap(this.player, this.groups.springs, (_p, object) => {
      this.handleSpring(object as Spring);
    });

    this.physics.add.overlap(this.player, this.groups.checkpoints, (_p, object) => {
      const checkpoint = object as Checkpoint;
      if (!checkpoint.activate()) return;
      this.checkpointPosition = checkpoint.spawnPoint();
      bus.emit('toast', { text: 'CHECKPOINT REACHED' });
      for (const child of this.groups.checkpoints.getChildren()) {
        const other = child as Checkpoint;
        if (other !== checkpoint) other.deactivate();
      }
    });

    this.physics.add.overlap(this.player, this.groups.npcs, (_p, object) => {
      const npc = object as Npc;
      npc.talk(this.time.now);
      if (npc.grantsDash) {
        this.player.unlockDash();
        npc.grantsDash = false;
        bus.emit('toast', { text: 'DASH UNLOCKED · SHIFT / X' });
      }
    });

    if (this.level.goal) {
      this.physics.add.overlap(this.player, this.level.goal, () => {
        this.completeLevel();
      });
    }
  }

  private bindKeys(): void {
    this.input.keyboard?.on('keydown-ESC', () => this.pauseGame());
    this.input.keyboard?.on('keydown-P', () => this.pauseGame());
    this.input.keyboard?.on('keydown-R', () => {
      if (!this.finished) this.scene.restart({ levelId: this.levelDef.id });
    });
    this.input.keyboard?.on('keydown-M', () => {
      const nowMuted = toggleMuted();
      bus.emit('toast', { text: nowMuted ? 'Sound off (M to unmute)' : 'Sound on' });
    });
    this.input.keyboard?.on('keydown-BACKTICK', () => {
      if (!this.tuning) this.tuning = new TuningPanel(this);
      this.tuning.toggle();
    });
  }

  /* ------------------------------------------------------- interaction */

  private handleCoin(coin: Coin): void {
    if (!coin.collect()) return;
    gameState.addCoin();
    playSfx('coin');
    this.burst(coin.x, coin.y, 0xffd166, 6);
  }

  private handleEnemy(enemy: Enemy): void {
    if (!enemy.alive) return;

    const player = this.player;
    const stomping = player.body.velocity.y > 40 && player.body.bottom <= enemy.body.top + 18;

    if (stomping) {
      const sfx: 'split' | 'pop' | 'stomp' =
        enemy instanceof Splitling ? (enemy.willSplit ? 'split' : 'pop') : 'stomp';
      enemy.kill();
      player.bounce();
      gameState.addScore(enemy.points);
      playSfx(sfx);
      this.burst(enemy.x, enemy.y, enemy instanceof Splitling ? 0x7ef2d0 : 0x9a6cff, 8);
      this.cameras.main.shake(70, 0.0035);
      return;
    }

    if (!player.hurt(enemy.x, this.time.now)) return;
    playSfx('hurt');
    this.burst(player.x, player.y, 0xff6b6b, 5);
    if (!gameState.loseLife()) this.gameOver();
  }

  private handleSpring(spring: Spring): void {
    const player = this.player;
    // Only launch when not already travelling upward: avoids re-triggering.
    if (player.body.velocity.y < -50 || !spring.canTrigger()) return;
    spring.trigger();
    player.springBounce();
    playSfx('spring');
    this.burst(spring.x, spring.y - 8, 0xff8ba5, 6);
  }

  /** An arrow reached a bird: award coins, pop the bird, and show the reward. */
  private handleBirdHit(arrow: Arrow, bird: Bird): void {
    if (!arrow.active || !bird.alive) return;

    arrow.destroy();
    bird.kill();

    // Five separate coins keeps the HUD/score wiring identical to a pickup.
    for (let i = 0; i < 5; i++) gameState.addCoin();
    playSfx('coin');
    this.burst(bird.x, bird.y, 0xffb03a, 10);
    this.floatText(bird.x, bird.y - 16, '+5 COINS!', '#ffd166');
    this.cameras.main.shake(60, 0.0025);
  }

  /** A short-lived world-space label that drifts up and fades out. */
  private floatText(x: number, y: number, text: string, color: string): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: GAME.FONT,
        fontSize: '16px',
        fontStyle: 'bold',
        color,
        stroke: '#1a0805',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.effects + 1);

    this.tweens.add({
      targets: label,
      y: y - 42,
      alpha: 0,
      scale: { from: 0.75, to: 1.15 },
      duration: 900,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  /* ------------------------------------------------------------- state */

  private killPlayer(): void {
    if (this.dying || this.finished) return;
    this.dying = true;

    this.player.kill();
    playSfx('hurt');
    const alive = gameState.loseLife();
    this.cameras.main.shake(140, 0.009);

    this.time.delayedCall(780, () => {
      if (alive) {
        this.scene.restart({ levelId: this.levelDef.id, checkpointPosition: this.checkpointPosition });
      }
      else this.gameOver();
    });
  }

  private gameOver(): void {
    if (this.finished) return;
    this.time.delayedCall(120, () => this.finishRun('gameover'));
  }

  private completeLevel(): void {
    if (this.finished || this.dying) return;
    this.finished = true;

    playSfx('complete');
    this.player.body.setVelocity(0, 0);
    this.player.body.enable = false;

    save.recordBest(this.levelDef.id, {
      coins: gameState.levelCoins,
      score: gameState.score,
    });

    const next = nextLevel(this.levelDef.id);
    if (next) save.unlock(next.id);

    bus.emit('level:complete', {
      levelId: this.levelDef.id,
      coins: gameState.levelCoins,
      score: gameState.score,
      lives: gameState.lives,
    });

    this.burst(this.player.x, this.player.y - 24, 0x7ef2d0, 18);
    this.cameras.main.flash(180, 255, 255, 255);

    this.time.delayedCall(550, () => this.finishRun('complete'));
  }

  private finishRun(outcome: RunResult['outcome']): void {
    if (this.finished && outcome === 'gameover') return;
    this.finished = true;

    const result: RunResult = {
      outcome,
      levelId: this.levelDef.id,
      coins: gameState.coins,
      score: gameState.score,
      lives: outcome === 'gameover' ? 0 : gameState.lives,
    };

    this.scene.stop(SCENES.HUD);
    this.scene.start(SCENES.RESULT, result);
  }

  private pauseGame(): void {
    if (this.finished || this.dying) return;
    this.scene.pause();
    this.scene.launch(SCENES.PAUSE, { levelId: this.levelDef.id });
  }

  /* -------------------------------------------------------- platform ride */

  /**
   * Carry whoever stands on a moving platform by its per-frame motion.
   *
   * We cannot use `platform.body.deltaX()` here: Arcade resets its delta after
   * the physics step, so by the time the scene's `update` runs it is always 0.
   * Instead we remember where each platform was last frame and move the rider
   * by the difference.
   */
  private carryRiders(): void {
    const body = this.player.body;
    const seen = new Set<MovingPlatform>();

    for (const child of this.groups.platforms.getChildren()) {
      const platform = child as MovingPlatform;
      const platformBody = platform.body;
      if (!platformBody || !platformBody.enable) continue;

      seen.add(platform);
      const prev = this.platformPrev.get(platform);
      const dx = prev ? platform.x - prev.x : 0;
      const dy = prev ? platform.y - prev.y : 0;
      this.platformPrev.set(platform, { x: platform.x, y: platform.y });
      if (dx === 0 && dy === 0) continue;

      if (!body.blocked.down) continue;
      if (Math.abs(body.bottom - platformBody.top) > 8) continue;
      if (body.right <= platformBody.left || body.left >= platformBody.right) continue;

      this.player.x += dx;
      this.player.y += dy;
    }

    for (const platform of this.platformPrev.keys()) {
      if (!seen.has(platform)) this.platformPrev.delete(platform);
    }
  }

  /* ------------------------------------------------------------ effects */

  private burst(x: number, y: number, tint: number, quantity: number): void {
    const emitter = this.add.particles(x, y, TEX.particle, {
      speed: { min: 60, max: 190 },
      angle: { min: 200, max: 340 },
      lifespan: 420,
      gravityY: 520,
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      tint,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(quantity);
    this.time.delayedCall(700, () => emitter.destroy());
  }
}
