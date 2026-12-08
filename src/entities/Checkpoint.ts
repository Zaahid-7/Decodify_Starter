import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/** Mid-level respawn beacon for long platforming routes. */
export class Checkpoint extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;
  checkpointActive = false;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.goal);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(DEPTH.items).setScale(0.62).setTint(0x48546b);
    this.body.setSize(26, 58);
    this.body.setOffset(3, 18);
    scene.groups.checkpoints.add(this);
  }

  activate(): boolean {
    if (this.checkpointActive) return false;
    this.checkpointActive = true;
    this.clearTint();
    this.setTint(0x35f2ff);
    this.scene.tweens.add({ targets: this, scale: 0.72, duration: 180, yoyo: true });
    return true;
  }

  deactivate(): void {
    this.checkpointActive = false;
    this.setTint(0x48546b);
  }

  spawnPoint(): { x: number; y: number } {
    return { x: this.x, y: this.y - GAME.TILE_SIZE };
  }
}
