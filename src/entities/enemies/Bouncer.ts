import { Enemy } from '@/entities/Enemy';
   import { TEX } from '@/core/textures';
   import type { GameScene } from '@/scenes/GameScene';

   export class Bouncer extends Enemy {
     private dir = -1;

     constructor(scene: GameScene, x: number, y: number, textureKey?: string) {
       const texture = textureKey && scene.textures.exists(textureKey) ? textureKey : TEX.walker;
       super(scene, x, y, texture, 0);
       this.body.setSize(24, 26);
       this.body.setOffset(4, 6);
       this.points = 150;
       // Keep custom art's own palette; only the default walker gets the warm tint.
       if (texture === TEX.walker) this.setTint(0xffa45c);
       scene.groups.enemies.add(this);
     }

     protected tick(): void {
       if (this.body.blocked.left) this.dir = 1;
       if (this.body.blocked.right) this.dir = -1;

       this.setVelocityX(this.dir * 45);
       if (this.body.blocked.down) this.setVelocityY(-330);
       this.setFlipX(this.dir > 0);
     }
   }