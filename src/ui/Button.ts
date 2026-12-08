import Phaser from 'phaser';
import { GAME } from '@/config/game';

export interface ButtonOptions {
  width?: number;
  height?: number;
  primary?: boolean;
  onClick: () => void;
}

export class Button extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Rectangle;
  private labelText: Phaser.GameObjects.Text;
  private normal: number;
  private hover: number;

  constructor(scene: Phaser.Scene, x: number, y: number, label: string, options: ButtonOptions) {
    super(scene, x, y);

    const width = options.width ?? 240;
    const height = options.height ?? 46;

    // Brighter background colors (Clear Green for primary, Slate Blue-Grey for secondary)
    this.normal = options.primary ? 0x16a34a : 0x334155;
    this.hover = options.primary ? 0x22c55e : 0x475569;

    this.bg = scene.add.rectangle(0, 0, width, height, this.normal, 1).setOrigin(0.5);
    this.bg.setStrokeStyle(2, 0x4ade80, 0.9);

    this.labelText = scene.add
      .text(0, 0, label, {
        fontFamily: GAME.FONT,
        fontSize: '18px',
        color: '#ffffff',
        stroke: '#0f172a',
        strokeThickness: 5,
        shadow: { fill: false },
      })
      .setOrigin(0.5);

    this.add([this.bg, this.labelText]);
    this.setSize(width, height);
    this.setInteractive({ useHandCursor: true });

    this.on('pointerover', () => {
      this.bg.setFillStyle(this.hover);
      this.bg.setStrokeStyle(2, 0xffffff, 1);
    });
    this.on('pointerout', () => {
      this.bg.setFillStyle(this.normal);
      this.bg.setStrokeStyle(2, 0x4ade80, 0.9);
    });
    this.on('pointerdown', () => {
      this.bg.setFillStyle(this.normal);
      options.onClick();
    });

    scene.add.existing(this);
  }

  setSelected(selected: boolean): void {
    this.bg.setFillStyle(selected ? this.hover : this.normal);
    this.bg.setStrokeStyle(selected ? 3 : 2, 0xffffff, selected ? 1 : 0.9);
  }
}