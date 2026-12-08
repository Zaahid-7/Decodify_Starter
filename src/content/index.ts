import { registerEntity } from '@/core/Registry';
import { TEX } from '@/core/textures';
import { Coin } from '@/entities/Coin';
import { Checkpoint } from '@/entities/Checkpoint';
import { CrumblingPlatform } from '@/entities/CrumblingPlatform';
import { Goal } from '@/entities/Goal';
import { MovingPlatform } from '@/entities/MovingPlatform';
import { Npc } from '@/entities/Npc';
import { Bird } from '@/entities/enemies/Bird';
import { Bouncer } from '@/entities/enemies/Bouncer';
import { Orc } from '@/entities/enemies/Orc';
import { Splitling, SPLITLING_MAX_SIZE } from '@/entities/enemies/Splitling';
import { ThemeEnemy } from '@/entities/enemies/ThemeEnemy';
import { Walker } from '@/entities/enemies/Walker';
/**
 * ┌──────────────────────────────────────────────────────────────────┐
 * │  YOUR GAME LIVES HERE                                            │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * Every object in a level JSON is created by a factory registered below.
 * `"type": "coin"` in JSON -> the coin factory -> `new Coin(...)`.
 *
 * The built-ins are registered first. Add your own in the PARTICIPANT ZONE.
 *
 * The factory receives pixel coordinates (the level loader has already
 * converted the tile position for you).
 */

/* ------------------------------------------------------------ built-ins */

registerEntity('coin', (scene, spec) => new Coin(scene, spec.x, spec.y));

registerEntity('enemy.walker', (scene, spec) => new Walker(scene, spec.x, spec.y));

registerEntity('enemy.orc', (scene, spec) => new Orc(scene, spec.x, spec.y));

// Themed patrol enemies. Same rules, unique art per level.
registerEntity(
  'enemy.goblin',
  (scene, spec) =>
    new ThemeEnemy(scene, spec.x, spec.y, {
      texture: spec.texture === TEX.goblinCyber ? TEX.goblinCyber : TEX.goblin,
      animation: spec.texture === TEX.goblinCyber ? 'goblin-cyber-walk' : 'goblin-walk',
      speed: 68,
      points: 120,
      bodyWidth: 24,
      bodyHeight: 27,
      bodyOffsetX: 4,
      bodyOffsetY: 5,
    }),
);

registerEntity(
  'enemy.crystal',
  (scene, spec) =>
    new ThemeEnemy(scene, spec.x, spec.y, {
      texture: spec.texture === TEX.crystalCrawlerCyber ? TEX.crystalCrawlerCyber : TEX.crystalCrawler,
      animation: spec.texture === TEX.crystalCrawlerCyber ? 'crystal-cyber-walk' : 'crystal-walk',
      speed: 50,
      points: 140,
      bodyWidth: 26,
      bodyHeight: 20,
      bodyOffsetX: 3,
      bodyOffsetY: 8,
    }),
);

registerEntity(
  'enemy.imp',
  (scene, spec) =>
    new ThemeEnemy(scene, spec.x, spec.y, {
      texture: TEX.emberImp,
      animation: 'imp-walk',
      speed: 72,
      points: 160,
      bodyWidth: 22,
      bodyHeight: 26,
      bodyOffsetX: 5,
      bodyOffsetY: 5,
      hopVelocity: 300,
    }),
);

registerEntity('enemy.bird', (scene, spec) => new Bird(scene, spec.x, spec.y));

registerEntity('goal', (scene, spec) => new Goal(scene, spec.x, spec.y));
registerEntity('checkpoint', (scene, spec) => new Checkpoint(scene, spec.x, spec.y));

registerEntity('platform.moving', (scene, spec) => {
  return new MovingPlatform(scene, spec.x, spec.y, {
    dx: Number(spec.dx ?? 0),
    dy: Number(spec.dy ?? 0),
    speed: Number(spec.speed ?? 80),
  });
});

registerEntity('platform.crumbling', (scene, spec) => {
  return new CrumblingPlatform(scene, spec.x, spec.y, {
    respawn: Number(spec.respawn ?? 0),
  });
});

registerEntity('npc.keeper', (scene, spec) => {
  return new Npc(scene, spec.x, spec.y, {
    name: String(spec.name ?? 'Keeper'),
    lines: Array.isArray(spec.lines) ? spec.lines.map(String) : [],
    // Optional: `"texture": "npc-smith"` in level JSON after preloading
    // `assets/npc-smith.png`. See docs/CHARACTERS.md.
    texture: typeof spec.texture === 'string' ? spec.texture : undefined,
    grantsDash: Boolean(spec.grantsDash),
  });
});
registerEntity(
  'npc.smith',
  (scene, spec) => {
    const grantsDash = Boolean(spec.grantsDash);
    return new Npc(scene, spec.x, spec.y, {
      name: grantsDash ? String(spec.name ?? 'Ghost // Runner') : 'Smith',
      texture: grantsDash && typeof spec.texture === 'string' ? spec.texture : undefined,
      lines: grantsDash && Array.isArray(spec.lines)
        ? spec.lines.map(String)
        : ['I fix things.', 'Mostly things I broke.'],
      grantsDash,
    });
  },
);
registerEntity(
  'enemy.bouncer',
  (scene, spec) =>
    new Bouncer(scene, spec.x, spec.y, typeof spec.texture === 'string' ? spec.texture : undefined),
);
/* ------------------------------------------------- PARTICIPANT ZONE ___ */

// Original mechanic: recursive splitting slime.
//   { "type": "enemy.splitling", "x": 12, "y": 14, "size": 3 }
registerEntity(
  'enemy.splitling',
  (scene, spec) =>
    new Splitling(
      scene,
      spec.x,
      spec.y,
      Number(spec.size ?? SPLITLING_MAX_SIZE),
      -1,
      typeof spec.texture === 'string' ? spec.texture : undefined,
    ),
);

// TODO(workshop): register your NPC here (challenge 1).
// TODO(workshop): register your collectible here (challenge 6).
//
// One line each. The walkthroughs are in docs/CHALLENGES.md.
//
// Pattern:
//   import { MyThing } from '@/entities/MyThing';
//   registerEntity('my.thing', (scene, spec) => new MyThing(scene, spec.x, spec.y));

/**
 * A second NPC type. Copy this pattern for your own characters.
 *
 *   import { Npc } from '@/entities/Npc';
 *
 *   registerEntity('npc.smith', (scene, spec) =>
 *     new Npc(scene, spec.x, spec.y, {
 *       name: 'Smith',
 *       lines: ['I fix things.', 'Mostly things I broke.'],
 *     }),
 *   );
 *
 * Then in any level JSON:
 *
 *   { "type": "npc.smith", "x": 12, "y": 13 }
 */

/**
 * Your first enemy. Copy `Walker` (src/entities/enemies/Walker.ts) to a new
 * file, change how it moves, then register it here.
 *
 *   import { MySlime } from '@/entities/enemies/MySlime';
 *   registerEntity('enemy.slime', (scene, spec) => new MySlime(scene, spec.x, spec.y));
 */

// Nothing else needed: importing this file runs the registrations.
