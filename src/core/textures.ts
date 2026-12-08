import Phaser from 'phaser';
import { seededRandom } from '@/utils/math';

/**
 * All art in the starter is **generated at runtime** with the canvas API.
 *
 * That is a deliberate choice:
 *  - no external asset downloads, no licensing questions
 *  - every pixel is replaceable — see docs/ASSETS.md
 *  - participants can read exactly how a sprite is made
 *
 * To use your own art, drop a PNG in `public/assets/` and either load it in
 * PreloadScene or replace a generator here.
 */

export const TEX = {
  hero: 'hero',
  heroCyber: 'hero-cyber',
  walker: 'walker',
  npc: 'npc',
  npcFixer: 'npc-fixer',
  npcMechanic: 'npc-mechanic',
  coin: 'coin',
  goal: 'goal',
  spring: 'spring',
  spike: 'spike',
  water: 'water',
  waterTop: 'water-top',
  platform: 'platform',
  crumble: 'crumble',
  particle: 'particle',
  tileGrass: 'tile-grass',
  tileDirt: 'tile-dirt',
  tileStone: 'tile-stone',
  tileStoneTop: 'tile-stone-top',
  tileVictory: 'tile-victory',
  tileVictoryTop: 'tile-victory-top',
  tileCrystal: 'tile-crystal',
  tileCrystalTop: 'tile-crystal-top',
  tileInferno: 'tile-inferno',
  tileInfernoTop: 'tile-inferno-top',
  tileCyber: 'tile-cyber',
  tileCyberTop: 'tile-cyber-top',
  goblin: 'goblin',
  goblinCyber: 'goblin-cyber',
  crystalCrawler: 'crystal-crawler',
  crystalCrawlerCyber: 'crystal-crawler-cyber',
  emberImp: 'ember-imp',
  bird: 'bird',
  arrow: 'arrow',
  splitlingCrystal: 'splitling-crystal',
  splitlingEmber: 'splitling-ember',
  tileOneway: 'tile-oneway',
  splitling: 'splitling',
} as const;

/** The hero sheet is 8 frames of 32×32, laid out left to right. */
export const HERO_FRAME_SIZE = 32;
export const HERO_FRAME_COUNT = 8;

type Ctx = CanvasRenderingContext2D;

function makeCanvas(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: Ctx) => void,
): void {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) return;
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  texture.refresh();
}

function rounded(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function circle(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
}

/* ------------------------------------------------------------------ tiles */

function drawDirt(ctx: Ctx): void {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(0, 0, 32, 32);

  // subtle banding so large ground masses do not look flat
  ctx.fillStyle = 'rgba(0, 0, 0, 0.10)';
  ctx.fillRect(0, 22, 32, 10);

  const rand = seededRandom(7);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let i = 0; i < 9; i++) {
    ctx.fillRect(Math.floor(rand() * 28), 10 + Math.floor(rand() * 20), 3, 2);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(Math.floor(rand() * 28), 4 + Math.floor(rand() * 16), 2, 2);
  }

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 31, 31);
}

function drawGrassTop(ctx: Ctx): void {
  drawDirt(ctx);

  ctx.fillStyle = '#4fae56';
  ctx.fillRect(0, 0, 32, 9);
  ctx.fillStyle = '#6fd272';
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  ctx.fillRect(0, 9, 32, 2);

  // little blades poking down into the dirt
  ctx.fillStyle = '#4fae56';
  for (let i = 0; i < 4; i++) {
    const x = 3 + i * 8;
    ctx.fillRect(x, 9, 3, 3);
    ctx.fillRect(x + 1, 12, 1, 2);
  }
}

/**
 * Fantasy / cave stone block.
 *
 * The 1px dark border on every edge is deliberate: neighbouring tiles share it,
 * so a wall always shows a clean 2px mortar gap instead of smeared seams.
 */
function drawStone(ctx: Ctx): void {
  ctx.fillStyle = '#1b2431';
  ctx.fillRect(0, 0, 32, 32);

  const rand = seededRandom(17);
  const courseH = 8;
  for (let row = 0; row < 4; row++) {
    const y = row * courseH;
    const offset = row % 2 === 0 ? 0 : 8;

    for (let bx = -offset; bx < 32; bx += 16) {
      const face = row % 2 === 0 ? '#44546b' : '#3c4b60';
      ctx.fillStyle = face;
      ctx.fillRect(bx + 1, y + 1, 14, 6);

      // Raised top-left bevel.
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fillRect(bx + 1, y + 1, 14, 1);
      ctx.fillRect(bx + 1, y + 1, 1, 6);

      // Recessed bottom-right edge.
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(bx + 1, y + 6, 14, 1);
      ctx.fillRect(bx + 14, y + 1, 1, 6);

      // Sparse chips so long walls do not look stamped.
      if (rand() > 0.55) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
        ctx.fillRect(bx + 3 + Math.floor(rand() * 8), y + 3, 2, 2);
      }
    }
  }

  // Shared 1px mortar on the outside edge.
  ctx.fillStyle = '#151c26';
  ctx.fillRect(0, 0, 32, 1);
  ctx.fillRect(0, 31, 32, 1);
  ctx.fillRect(0, 0, 1, 32);
  ctx.fillRect(31, 0, 1, 32);
}

/** Stone block with a moss cap; used for the exposed top of a wall. */
function drawStoneTop(ctx: Ctx): void {
  drawStone(ctx);

  // Moss spans the full width so horizontal tops read as one continuous ledge.
  ctx.fillStyle = '#2c5a3a';
  ctx.fillRect(0, 0, 32, 7);
  ctx.fillStyle = '#417a48';
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = '#6fb469';
  ctx.fillRect(0, 0, 32, 2);

  // Ragged moss fringe hanging over the stone.
  const rand = seededRandom(23);
  ctx.fillStyle = '#2c5a3a';
  for (let x = 0; x < 32; x += 4) {
    ctx.fillRect(x, 6, 3, 1 + Math.floor(rand() * 3));
  }

  // A few hanging vines.
  ctx.fillStyle = '#25492f';
  for (let i = 0; i < 3; i++) {
    const x = 3 + i * 10 + Math.floor(rand() * 3);
    ctx.fillRect(x, 7, 2, 2 + Math.floor(rand() * 4));
  }

  // Faint rune carving on some blocks.
  if (rand() > 0.6) {
    ctx.fillStyle = 'rgba(242, 201, 76, 0.45)';
    ctx.fillRect(14, 11, 4, 1);
    ctx.fillRect(15, 12, 1, 4);
    ctx.fillRect(15, 15, 3, 1);
  }
}

/** Shared 1px outer mortar so neighbouring tiles keep a clean 2px gap. */
function drawMortarEdge(ctx: Ctx, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 32, 1);
  ctx.fillRect(0, 31, 32, 1);
  ctx.fillRect(0, 0, 1, 32);
  ctx.fillRect(31, 0, 1, 32);
}

/** Victory Day: deep-green stone with red brick courses. */
function drawVictoryTile(ctx: Ctx): void {
  ctx.fillStyle = '#042116';
  ctx.fillRect(0, 0, 32, 32);

  const rand = seededRandom(31);
  for (let row = 0; row < 4; row++) {
    const y = row * 8;
    const offset = row % 2 === 0 ? 0 : 8;

    for (let bx = -offset; bx < 32; bx += 16) {
      ctx.fillStyle = row % 2 === 0 ? '#b8233c' : '#9c1b31';
      ctx.fillRect(bx + 1, y + 1, 14, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(bx + 1, y + 1, 14, 1);
      ctx.fillRect(bx + 1, y + 1, 1, 6);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.fillRect(bx + 1, y + 6, 14, 1);
      ctx.fillRect(bx + 14, y + 1, 1, 6);

      if (rand() > 0.6) {
        ctx.fillStyle = 'rgba(255, 209, 102, 0.4)';
        ctx.fillRect(bx + 4 + Math.floor(rand() * 6), y + 3, 2, 2);
      }
    }
  }

  drawMortarEdge(ctx, '#03170f');
}

/** Victory Day top: green flag field with a red sun motif. */
function drawVictoryTop(ctx: Ctx): void {
  drawVictoryTile(ctx);

  ctx.fillStyle = '#0a5c3a';
  ctx.fillRect(0, 0, 32, 8);
  ctx.fillStyle = '#0f7a4a';
  ctx.fillRect(0, 0, 32, 5);
  ctx.fillStyle = '#1cab68';
  ctx.fillRect(0, 0, 32, 2);

  // Red sun disc, repeated like a celebration banner.
  circle(ctx, 16, 4, 3);
  ctx.fillStyle = '#e12a41';
  ctx.fill();

  // Green fringe hanging into the red brick.
  const rand = seededRandom(37);
  ctx.fillStyle = '#0a5c3a';
  for (let x = 0; x < 32; x += 4) {
    ctx.fillRect(x, 7, 3, 1 + Math.floor(rand() * 2));
  }
}

/** Crystal Cavern: indigo rock threaded with glowing cyan veins. */
function drawCrystalTile(ctx: Ctx): void {
  ctx.fillStyle = '#070d1c';
  ctx.fillRect(0, 0, 32, 32);

  const rand = seededRandom(41);
  for (let row = 0; row < 4; row++) {
    const y = row * 8;
    const offset = row % 2 === 0 ? 0 : 8;

    for (let bx = -offset; bx < 32; bx += 16) {
      ctx.fillStyle = row % 2 === 0 ? '#1c2b4d' : '#162240';
      ctx.fillRect(bx + 1, y + 1, 14, 6);
      ctx.fillStyle = 'rgba(111, 227, 255, 0.16)';
      ctx.fillRect(bx + 1, y + 1, 14, 1);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.fillRect(bx + 1, y + 6, 14, 1);

      // Short crystal seams inside the rock.
      if (rand() > 0.45) {
        ctx.strokeStyle = 'rgba(89, 240, 255, 0.65)';
        ctx.lineWidth = 1;
        const sx = bx + 3 + Math.floor(rand() * 6);
        ctx.beginPath();
        ctx.moveTo(sx, y + 3);
        ctx.lineTo(sx + 2, y + 3 + Math.floor(rand() * 3));
        ctx.lineTo(sx + 1, y + 6);
        ctx.stroke();
      }
    }
  }

  drawMortarEdge(ctx, '#040914');
}

/** Crystal Cavern top: a ledge crowned with glowing crystal spikes. */
function drawCrystalTop(ctx: Ctx): void {
  drawCrystalTile(ctx);

  ctx.fillStyle = '#0a1226';
  ctx.fillRect(0, 0, 32, 5);
  ctx.fillStyle = '#1c2b4d';
  ctx.fillRect(0, 4, 32, 3);

  const spikes: Array<[number, number, number]> = [
    [5, 4, 2.5],
    [12, 1, 2],
    [20, 3, 3.2],
    [27, 2, 2.2],
  ];

  for (const [x, tip, half] of spikes) {
    const baseY = 11;
    ctx.fillStyle = '#59f0ff';
    ctx.beginPath();
    ctx.moveTo(x - half, baseY);
    ctx.lineTo(x, tip);
    ctx.lineTo(x + half, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.moveTo(x - 0.5, baseY - 1);
    ctx.lineTo(x, tip + 1);
    ctx.lineTo(x + 1, baseY - 1);
    ctx.closePath();
    ctx.fill();
  }

  // Glow at the base of the crystals.
  ctx.fillStyle = 'rgba(89, 240, 255, 0.22)';
  ctx.fillRect(0, 8, 32, 3);
}

/** Volcano Inferno: charcoal basalt cracked by molten seams. */
function drawInfernoTile(ctx: Ctx): void {
  ctx.fillStyle = '#0f0f12';
  ctx.fillRect(0, 0, 32, 32);

  const rand = seededRandom(53);
  for (let row = 0; row < 4; row++) {
    const y = row * 8;
    const offset = row % 2 === 0 ? 0 : 8;

    for (let bx = -offset; bx < 32; bx += 16) {
      ctx.fillStyle = row % 2 === 0 ? '#25252b' : '#1d1d22';
      ctx.fillRect(bx + 1, y + 1, 14, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.fillRect(bx + 1, y + 1, 14, 1);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(bx + 1, y + 6, 14, 1);

      // Molten crack.
      if (rand() > 0.4) {
        const sx = bx + 3 + Math.floor(rand() * 7);
        ctx.strokeStyle = '#ff5722';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx, y + 2);
        ctx.lineTo(sx + 2, y + 4);
        ctx.lineTo(sx + 1, y + 7);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 176, 58, 0.8)';
        ctx.beginPath();
        ctx.moveTo(sx + 0.5, y + 2);
        ctx.lineTo(sx + 2.5, y + 4);
        ctx.stroke();
      }
    }
  }

  drawMortarEdge(ctx, '#08080a');
}

/** Volcano Inferno top: charcoal crust split by a glowing lava seam. */
function drawInfernoTop(ctx: Ctx): void {
  drawInfernoTile(ctx);

  ctx.fillStyle = '#2d2d34';
  ctx.fillRect(0, 0, 32, 7);
  ctx.fillStyle = '#3c3c45';
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = '#ff5722';
  ctx.fillRect(0, 0, 32, 2);
  ctx.fillStyle = '#ffb03a';
  ctx.fillRect(0, 0, 32, 1);

  // Embers scattered on the crust.
  const rand = seededRandom(59);
  ctx.fillStyle = 'rgba(255, 176, 58, 0.9)';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(3 + Math.floor(rand() * 26), 4 + Math.floor(rand() * 3), 1, 1);
  }
}

/** Night-city alloy panels with luminous circuit seams. */
function drawCyberTile(ctx: Ctx): void {
  ctx.fillStyle = '#101426'; ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#1b2037';
  ctx.fillRect(1, 1, 14, 6); ctx.fillRect(17, 1, 14, 6);
  ctx.fillRect(1, 9, 14, 6); ctx.fillRect(17, 9, 14, 6);
  ctx.fillRect(1, 17, 14, 6); ctx.fillRect(17, 17, 14, 6);
  ctx.fillRect(1, 25, 14, 6); ctx.fillRect(17, 25, 14, 6);
  ctx.fillStyle = 'rgba(53,242,255,.7)'; ctx.fillRect(3, 2, 8, 1); ctx.fillRect(22, 10, 7, 1);
  ctx.fillStyle = 'rgba(255,63,189,.65)'; ctx.fillRect(12, 18, 2, 4); ctx.fillRect(20, 26, 8, 1);
  drawMortarEdge(ctx, '#080b17');
}
function drawCyberTop(ctx: Ctx): void {
  drawCyberTile(ctx);
  ctx.fillStyle = '#101426'; ctx.fillRect(0, 0, 32, 8);
  ctx.fillStyle = '#242b47'; ctx.fillRect(0, 0, 32, 5);
  ctx.fillStyle = '#35f2ff'; ctx.fillRect(0, 0, 32, 2);
  ctx.fillStyle = '#ff3fbd'; ctx.fillRect(5, 5, 8, 1); ctx.fillRect(22, 5, 5, 1);
}

function drawOneway(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#c98a4b';
  ctx.fillRect(0, 6, 32, 8);
  ctx.fillStyle = '#e8ab63';
  ctx.fillRect(0, 6, 32, 3);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, 12, 32, 2);
  // a hint of support so the platform reads as solid
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(6, 14, 3, 4);
  ctx.fillRect(23, 14, 3, 4);
}

function drawSpike(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = '#3d4450';
  ctx.fillRect(2, 26, 28, 5);
  ctx.fillStyle = '#c9d1d9';
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const x = 2 + i * 7;
    ctx.beginPath();
    ctx.moveTo(x, 26);
    ctx.lineTo(x + 3.5, 12);
    ctx.lineTo(x + 7, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  for (let i = 0; i < 4; i++) {
    const x = 2 + i * 7;
    ctx.fillRect(x + 3, 16, 1, 8);
  }
}

function drawWater(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);

  const depth = ctx.createLinearGradient(0, 0, 0, 32);
  depth.addColorStop(0, '#2a9fd6');
  depth.addColorStop(0.55, '#1573b3');
  depth.addColorStop(1, '#0b416f');
  ctx.fillStyle = depth;
  ctx.fillRect(0, 0, 32, 32);

  // Slow highlight bands so a pool does not read as a flat blue rectangle.
  ctx.strokeStyle = 'rgba(160, 240, 255, 0.28)';
  ctx.lineWidth = 1;
  for (let row = 9; row < 32; row += 11) {
    ctx.beginPath();
    for (let x = 0; x <= 32; x += 4) {
      const y = row + Math.sin((x / 32) * Math.PI * 2 + row * 0.7) * 1.6;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Rising bubbles.
  ctx.fillStyle = 'rgba(210, 250, 255, 0.42)';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(4 + i * 8, 20 - (i % 2) * 5, 2, 2);
  }
}

function drawWaterTop(ctx: Ctx): void {
  drawWater(ctx);

  // Brighter surface line + foam so the top of a pool reads at a glance.
  ctx.fillStyle = 'rgba(8, 48, 84, 0.9)';
  ctx.fillRect(0, 0, 32, 5);
  ctx.strokeStyle = 'rgba(176, 244, 255, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.quadraticCurveTo(8, 1, 16, 5);
  ctx.quadraticCurveTo(24, 9, 32, 4);
  ctx.stroke();
  ctx.fillStyle = 'rgba(220, 252, 255, 0.8)';
  ctx.fillRect(3, 4, 3, 2);
  ctx.fillRect(11, 2, 2, 2);
  ctx.fillRect(25, 6, 3, 2);
}

function drawSpring(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // base
  ctx.fillStyle = '#4b5563';
  ctx.fillRect(3, 27, 26, 5);
  // coil
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(9, 26);
  ctx.lineTo(23, 23);
  ctx.lineTo(9, 20);
  ctx.lineTo(23, 17);
  ctx.stroke();
  // top plate
  ctx.fillStyle = '#ef476f';
  rounded(ctx, 4, 11, 24, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#ff7a99';
  ctx.fillRect(6, 11, 20, 3);
}

function drawPlatform(ctx: Ctx): void {
  ctx.clearRect(0, 0, 96, 24);
  ctx.fillStyle = '#b07a3c';
  rounded(ctx, 0, 2, 96, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#d79a55';
  ctx.fillRect(2, 3, 92, 5);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(2, 17, 92, 3);
  ctx.fillStyle = '#5d3d1c';
  [10, 48, 86].forEach((x) => {
    circle(ctx, x, 11, 2);
    ctx.fill();
  });
}

function drawCrumble(ctx: Ctx): void {
  ctx.clearRect(0, 0, 96, 24);

  ctx.fillStyle = '#4a3a35';
  rounded(ctx, 0, 2, 96, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#6d564a';
  ctx.fillRect(2, 3, 92, 5);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(2, 17, 92, 3);

  // Fracture lines with a hot ember glow underneath.
  ctx.strokeStyle = 'rgba(255, 150, 60, 0.85)';
  ctx.lineWidth = 1.5;
  const cracks: Array<Array<[number, number]>> = [
    [
      [12, 4],
      [17, 10],
      [14, 18],
    ],
    [
      [34, 3],
      [38, 9],
      [33, 15],
      [36, 19],
    ],
    [
      [58, 4],
      [54, 11],
      [60, 16],
    ],
    [
      [78, 3],
      [74, 9],
      [81, 14],
      [77, 19],
    ],
  ];
  for (const crack of cracks) {
    ctx.beginPath();
    crack.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  }

  // Chipped chunks along the underside.
  ctx.fillStyle = '#3a2c28';
  ctx.fillRect(10, 19, 4, 2);
  ctx.fillRect(52, 19, 5, 2);
  ctx.fillRect(84, 19, 3, 2);
}

/* ------------------------------------------------------------------- items */

function drawCoin(ctx: Ctx): void {
  ctx.clearRect(0, 0, 24, 24);
  circle(ctx, 12, 12, 10);
  ctx.fillStyle = '#c98a12';
  ctx.fill();
  circle(ctx, 12, 12, 8);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  circle(ctx, 12, 12, 5);
  ctx.fillStyle = '#f2b632';
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(9, 8, 3, Math.PI * 0.9, Math.PI * 1.7);
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#b8790a';
  ctx.fillRect(11, 7, 2, 10);
}

function drawGoal(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 96);
  // pole
  ctx.fillStyle = '#b9c2cc';
  ctx.fillRect(13, 6, 6, 90);
  ctx.fillStyle = '#e8eef4';
  ctx.fillRect(13, 6, 2, 90);
  // ball on top
  circle(ctx, 16, 6, 4);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  // flag
  ctx.fillStyle = '#ef476f';
  ctx.beginPath();
  ctx.moveTo(19, 10);
  ctx.lineTo(31, 18);
  ctx.lineTo(19, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff8ba5';
  ctx.beginPath();
  ctx.moveTo(19, 10);
  ctx.lineTo(26, 14);
  ctx.lineTo(19, 18);
  ctx.closePath();
  ctx.fill();
}

function drawCyberNpc(ctx: Ctx, variant = 0): void {
  const coat = variant === 1 ? '#1b3442' : '#21243c';
  const trim = variant === 2 ? '#ffd166' : '#ff3fbd';
  ctx.clearRect(0, 0, 32, 32);
  // Cyberpunk street tech: hood, face display, cyan data stripe.
  ctx.strokeStyle = '#35f2ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, 7);
  ctx.lineTo(16, 3);
  ctx.stroke();
  circle(ctx, 16, 3, 2);
  ctx.fillStyle = '#ff3fbd';
  ctx.fill();
  // body
  ctx.fillStyle = coat;
  rounded(ctx, 7, 7, 18, 20, 7);
  ctx.fill();
  ctx.fillStyle = trim;
  rounded(ctx, 9, 8, 14, 8, 5);
  ctx.fill();
  // visor
  ctx.fillStyle = '#122030';
  rounded(ctx, 9, 14, 14, 7, 3);
  ctx.fill();
  ctx.fillStyle = variant === 1 ? '#ff3fbd' : '#35f2ff';
  circle(ctx, 13, 17, 1.6);
  ctx.fill();
  circle(ctx, 19, 17, 1.6);
  ctx.fill();
  // feet
  ctx.fillStyle = '#101426';
  rounded(ctx, 8, 26, 6, 4, 2);
  ctx.fill();
  rounded(ctx, 18, 26, 6, 4, 2);
  ctx.fill();
}

function drawNpc(ctx: Ctx): void {
  ctx.clearRect(0, 0, 32, 32);
  // antenna
  ctx.strokeStyle = '#9fb4cc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, 7);
  ctx.lineTo(16, 3);
  ctx.stroke();
  circle(ctx, 16, 3, 2);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  // body
  ctx.fillStyle = '#5aa9f2';
  rounded(ctx, 7, 7, 18, 20, 7);
  ctx.fill();
  ctx.fillStyle = '#8ac6ff';
  rounded(ctx, 9, 8, 14, 8, 5);
  ctx.fill();
  // visor
  ctx.fillStyle = '#122030';
  rounded(ctx, 9, 14, 14, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#7ef2d0';
  circle(ctx, 13, 17, 1.6);
  ctx.fill();
  circle(ctx, 19, 17, 1.6);
  ctx.fill();
  // feet
  ctx.fillStyle = '#2f5f8f';
  rounded(ctx, 8, 26, 6, 4, 2);
  ctx.fill();
  rounded(ctx, 18, 26, 6, 4, 2);
  ctx.fill();
}

function drawWalker(ctx: Ctx): void {
  // two 32×32 frames side by side
  ctx.clearRect(0, 0, 64, 32);
  const frame = (ox: number, squash: number, footShift: number) => {
    const h = 18 + squash;
    const top = 30 - h;
    ctx.fillStyle = '#8f5cf7';
    rounded(ctx, ox + 6, top, 20, h, 8);
    ctx.fill();
    ctx.fillStyle = '#b58bff';
    rounded(ctx, ox + 8, top + 2, 16, 7, 5);
    ctx.fill();

    // eyes
    ctx.fillStyle = '#ffffff';
    circle(ctx, ox + 12, top + 8, 3);
    ctx.fill();
    circle(ctx, ox + 20, top + 8, 3);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    circle(ctx, ox + 12.8, top + 8.4, 1.4);
    ctx.fill();
    circle(ctx, ox + 20.8, top + 8.4, 1.4);
    ctx.fill();

    // feet
    ctx.fillStyle = '#4a2f99';
    rounded(ctx, ox + 7 + footShift, 27, 7, 4, 2);
    ctx.fill();
    rounded(ctx, ox + 18 - footShift, 27, 7, 4, 2);
    ctx.fill();
  };
  frame(0, 0, 1);
  frame(32, 2, -1);
}

/** Victory Day enemy: a red-and-green banner goblin. */
function drawCyberGoblin(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);

  const frame = (ox: number, bob: number, footShift: number) => {
    const top = 8 + bob;

    // feet
    ctx.fillStyle = '#121529';
    rounded(ctx, ox + 8 + footShift, 27, 7, 4, 2);
    ctx.fill();
    rounded(ctx, ox + 18 - footShift, 27, 7, 4, 2);
    ctx.fill();

    // tunic
    ctx.fillStyle = '#20253b';
    rounded(ctx, ox + 7, top + 9, 18, 13, 5);
    ctx.fill();
    ctx.fillStyle = '#12182b';
    rounded(ctx, ox + 7, top + 18, 18, 4, 3);
    ctx.fill();
    ctx.fillStyle = '#35f2ff';
    ctx.fillRect(ox + 7, top + 12, 18, 3);

    // arms
    ctx.fillStyle = '#343a56';
    rounded(ctx, ox + 4, top + 11, 4, 8, 2);
    ctx.fill();
    rounded(ctx, ox + 24, top + 11, 4, 8, 2);
    ctx.fill();

    // head + ears
    ctx.fillStyle = '#4a3957';
    circle(ctx, ox + 16, top + 7, 7);
    ctx.fill();
    ctx.fillStyle = '#343a56';
    ctx.beginPath();
    ctx.moveTo(ox + 9, top + 5);
    ctx.lineTo(ox + 3, top + 2);
    ctx.lineTo(ox + 9, top + 9);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ox + 23, top + 5);
    ctx.lineTo(ox + 29, top + 2);
    ctx.lineTo(ox + 23, top + 9);
    ctx.closePath();
    ctx.fill();

    // red hood
    ctx.fillStyle = '#ff3fbd';
    ctx.beginPath();
    ctx.arc(ox + 16, top + 5, 7, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff9be1';
    ctx.fillRect(ox + 9, top + 4, 14, 1);

    // eyes + tusks
    ctx.fillStyle = '#35f2ff';
    circle(ctx, ox + 13, top + 8, 2);
    ctx.fill();
    circle(ctx, ox + 19, top + 8, 2);
    ctx.fill();
    ctx.fillStyle = '#080817';
    circle(ctx, ox + 13.5, top + 8.3, 0.9);
    ctx.fill();
    circle(ctx, ox + 19.5, top + 8.3, 0.9);
    ctx.fill();
    ctx.fillStyle = '#f8fbff';
    ctx.fillRect(ox + 12, top + 11, 2, 2);
    ctx.fillRect(ox + 18, top + 11, 2, 2);
    ctx.fillStyle = '#101b12';
    ctx.fillRect(ox + 14, top + 11, 4, 1);
  };

  frame(0, 0, 1);
  frame(32, 1, -1);
}

function drawGoblin(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);

  const frame = (ox: number, bob: number, footShift: number) => {
    const top = 8 + bob;

    // feet
    ctx.fillStyle = '#1f4d2c';
    rounded(ctx, ox + 8 + footShift, 27, 7, 4, 2);
    ctx.fill();
    rounded(ctx, ox + 18 - footShift, 27, 7, 4, 2);
    ctx.fill();

    // tunic
    ctx.fillStyle = '#b8233c';
    rounded(ctx, ox + 7, top + 9, 18, 13, 5);
    ctx.fill();
    ctx.fillStyle = '#9c1b31';
    rounded(ctx, ox + 7, top + 18, 18, 4, 3);
    ctx.fill();
    ctx.fillStyle = '#0f7a4a';
    ctx.fillRect(ox + 7, top + 12, 18, 3);

    // arms
    ctx.fillStyle = '#4f9d54';
    rounded(ctx, ox + 4, top + 11, 4, 8, 2);
    ctx.fill();
    rounded(ctx, ox + 24, top + 11, 4, 8, 2);
    ctx.fill();

    // head + ears
    ctx.fillStyle = '#5cb35f';
    circle(ctx, ox + 16, top + 7, 7);
    ctx.fill();
    ctx.fillStyle = '#4f9d54';
    ctx.beginPath();
    ctx.moveTo(ox + 9, top + 5);
    ctx.lineTo(ox + 3, top + 2);
    ctx.lineTo(ox + 9, top + 9);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ox + 23, top + 5);
    ctx.lineTo(ox + 29, top + 2);
    ctx.lineTo(ox + 23, top + 9);
    ctx.closePath();
    ctx.fill();

    // red hood
    ctx.fillStyle = '#c02543';
    ctx.beginPath();
    ctx.arc(ox + 16, top + 5, 7, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e12a41';
    ctx.fillRect(ox + 9, top + 4, 14, 1);

    // eyes + tusks
    ctx.fillStyle = '#ffe9a8';
    circle(ctx, ox + 13, top + 8, 2);
    ctx.fill();
    circle(ctx, ox + 19, top + 8, 2);
    ctx.fill();
    ctx.fillStyle = '#101b12';
    circle(ctx, ox + 13.5, top + 8.3, 0.9);
    ctx.fill();
    circle(ctx, ox + 19.5, top + 8.3, 0.9);
    ctx.fill();
    ctx.fillStyle = '#f2f7ec';
    ctx.fillRect(ox + 12, top + 11, 2, 2);
    ctx.fillRect(ox + 18, top + 11, 2, 2);
    ctx.fillStyle = '#101b12';
    ctx.fillRect(ox + 14, top + 11, 4, 1);
  };

  frame(0, 0, 1);
  frame(32, 1, -1);
}

/** Crystal Cavern enemy: a crystal-backed crawler. */
function drawCyberCrystalCrawler(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);

  const frame = (ox: number, legShift: number) => {
    // legs
    ctx.strokeStyle = '#ff3fbd';
    ctx.lineWidth = 2;
    for (const [x, dx] of [
      [9, legShift],
      [14, -legShift],
      [19, legShift],
      [24, -legShift],
    ]) {
      ctx.beginPath();
      ctx.moveTo(ox + x, 21);
      ctx.lineTo(ox + x + dx, 28);
      ctx.stroke();
    }

    // crystal spines
    const spines: Array<[number, number, number]> = [
      [8, 13, 2.5],
      [13, 7, 3],
      [19, 9, 3],
      [24, 14, 2.5],
    ];
    for (const [x, top, half] of spines) {
      ctx.fillStyle = '#ff3fbd';
      ctx.beginPath();
      ctx.moveTo(ox + x - half, 18);
      ctx.lineTo(ox + x, top);
      ctx.lineTo(ox + x + half, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillRect(ox + x, top + 2, 1, 5);
    }

    // body
    ctx.fillStyle = '#171d32';
    ctx.beginPath();
    ctx.ellipse(ox + 16, 20, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#26324a';
    ctx.beginPath();
    ctx.ellipse(ox + 14, 18, 7, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // eyes
    ctx.fillStyle = '#35f2ff';
    circle(ctx, ox + 11, 19, 2);
    ctx.fill();
    circle(ctx, ox + 19, 19, 2);
    ctx.fill();
    ctx.fillStyle = '#080817';
    circle(ctx, ox + 11.4, 19.3, 0.9);
    ctx.fill();
    circle(ctx, ox + 19.4, 19.3, 0.9);
    ctx.fill();
  };

  frame(0, 1);
  frame(32, -1);
}

function drawCrystalCrawler(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);

  const frame = (ox: number, legShift: number) => {
    // legs
    ctx.strokeStyle = '#162240';
    ctx.lineWidth = 2;
    for (const [x, dx] of [
      [9, legShift],
      [14, -legShift],
      [19, legShift],
      [24, -legShift],
    ]) {
      ctx.beginPath();
      ctx.moveTo(ox + x, 21);
      ctx.lineTo(ox + x + dx, 28);
      ctx.stroke();
    }

    // crystal spines
    const spines: Array<[number, number, number]> = [
      [8, 13, 2.5],
      [13, 7, 3],
      [19, 9, 3],
      [24, 14, 2.5],
    ];
    for (const [x, top, half] of spines) {
      ctx.fillStyle = '#59f0ff';
      ctx.beginPath();
      ctx.moveTo(ox + x - half, 18);
      ctx.lineTo(ox + x, top);
      ctx.lineTo(ox + x + half, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillRect(ox + x, top + 2, 1, 5);
    }

    // body
    ctx.fillStyle = '#2a3f6b';
    ctx.beginPath();
    ctx.ellipse(ox + 16, 20, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f5c95';
    ctx.beginPath();
    ctx.ellipse(ox + 14, 18, 7, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // eyes
    ctx.fillStyle = '#bff8ff';
    circle(ctx, ox + 11, 19, 2);
    ctx.fill();
    circle(ctx, ox + 19, 19, 2);
    ctx.fill();
    ctx.fillStyle = '#071426';
    circle(ctx, ox + 11.4, 19.3, 0.9);
    ctx.fill();
    circle(ctx, ox + 19.4, 19.3, 0.9);
    ctx.fill();
  };

  frame(0, 1);
  frame(32, -1);
}

/** Volcano Peak enemy: an ember imp with a flame crest. */
function drawEmberImp(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);

  const frame = (ox: number, bob: number, footShift: number) => {
    const top = 9 + bob;

    // feet
    ctx.fillStyle = '#2b1410';
    rounded(ctx, ox + 8 + footShift, 27, 7, 4, 2);
    ctx.fill();
    rounded(ctx, ox + 18 - footShift, 27, 7, 4, 2);
    ctx.fill();

    // flame crest
    ctx.fillStyle = '#ff5a1f';
    ctx.beginPath();
    ctx.moveTo(ox + 9, top + 3);
    ctx.quadraticCurveTo(ox + 12, top - 6, ox + 16, top - 8);
    ctx.quadraticCurveTo(ox + 16, top - 1, ox + 20, top + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffc04a';
    ctx.beginPath();
    ctx.moveTo(ox + 13, top + 2);
    ctx.quadraticCurveTo(ox + 16, top - 5, ox + 18, top + 2);
    ctx.closePath();
    ctx.fill();

    // body
    ctx.fillStyle = '#7a2416';
    rounded(ctx, ox + 8, top + 4, 16, 17, 6);
    ctx.fill();
    ctx.fillStyle = '#4a150e';
    rounded(ctx, ox + 8, top + 17, 16, 5, 3);
    ctx.fill();

    // arms + claws
    ctx.fillStyle = '#8f2c1a';
    rounded(ctx, ox + 4, top + 9, 4, 9, 2);
    ctx.fill();
    rounded(ctx, ox + 24, top + 9, 4, 9, 2);
    ctx.fill();
    ctx.fillStyle = '#ffb03a';
    ctx.fillRect(ox + 4, top + 17, 2, 2);
    ctx.fillRect(ox + 26, top + 17, 2, 2);

    // horns
    ctx.fillStyle = '#2b1410';
    ctx.beginPath();
    ctx.moveTo(ox + 10, top + 6);
    ctx.lineTo(ox + 6, top + 1);
    ctx.lineTo(ox + 12, top + 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ox + 22, top + 6);
    ctx.lineTo(ox + 26, top + 1);
    ctx.lineTo(ox + 20, top + 4);
    ctx.closePath();
    ctx.fill();

    // eyes + grin
    ctx.fillStyle = '#ffe9a8';
    circle(ctx, ox + 13, top + 10, 2);
    ctx.fill();
    circle(ctx, ox + 19, top + 10, 2);
    ctx.fill();
    ctx.fillStyle = '#1a0805';
    circle(ctx, ox + 13.4, top + 10.3, 0.9);
    ctx.fill();
    circle(ctx, ox + 19.4, top + 10.3, 0.9);
    ctx.fill();
    ctx.strokeStyle = '#1a0805';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(ox + 16, top + 13, 3, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  };

  frame(0, 0, 1);
  frame(32, 1, -1);
}

/** Volcano Peak: a charcoal bird with molten-orange wing tips. */
function drawBird(ctx: Ctx): void {
  ctx.clearRect(0, 0, 64, 32);

  const frame = (ox: number, wingLift: number) => {
    // Wing (up in frame 0, down in frame 1).
    ctx.fillStyle = '#3a3a43';
    ctx.beginPath();
    ctx.moveTo(ox + 14, 15);
    ctx.quadraticCurveTo(ox + 7, 13 - wingLift, ox + 3, 8 - wingLift);
    ctx.quadraticCurveTo(ox + 9, 12 - wingLift * 0.4, ox + 17, 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff5722';
    ctx.beginPath();
    ctx.moveTo(ox + 5, 9 - wingLift);
    ctx.lineTo(ox + 3, 8 - wingLift);
    ctx.lineTo(ox + 8, 12 - wingLift * 0.4);
    ctx.closePath();
    ctx.fill();

    // Tail feathers.
    ctx.fillStyle = '#232329';
    ctx.beginPath();
    ctx.moveTo(ox + 12, 15);
    ctx.lineTo(ox + 3, 20);
    ctx.lineTo(ox + 12, 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff8b3d';
    ctx.fillRect(ox + 3, 19, 4, 1);

    // Body.
    ctx.fillStyle = '#2a2a31';
    rounded(ctx, ox + 10, 12, 15, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#3d3d47';
    rounded(ctx, ox + 12, 13, 11, 4, 3);
    ctx.fill();

    // Head + beak (kept inside this 32×32 frame).
    ctx.fillStyle = '#33333c';
    circle(ctx, ox + 23, 12, 5);
    ctx.fill();
    ctx.fillStyle = '#ffb03a';
    ctx.beginPath();
    ctx.moveTo(ox + 27, 10);
    ctx.lineTo(ox + 31, 12);
    ctx.lineTo(ox + 27, 14);
    ctx.closePath();
    ctx.fill();

    // Eye.
    ctx.fillStyle = '#ffe9a8';
    circle(ctx, ox + 24, 11, 2);
    ctx.fill();
    ctx.fillStyle = '#100806';
    circle(ctx, ox + 24.6, 11, 0.9);
    ctx.fill();

    // Tiny feet tucked under the body.
    ctx.fillStyle = '#1a1a1f';
    ctx.fillRect(ox + 16, 22, 2, 3);
    ctx.fillRect(ox + 21, 22, 2, 3);

    // Ember trail.
    ctx.fillStyle = 'rgba(255, 87, 34, 0.85)';
    ctx.fillRect(ox + 5, 14, 2, 1);
    ctx.fillRect(ox + 1, 17, 1, 1);
  };

  frame(0, 2);
  frame(32, -2);
}

/** Player projectile: a small arrow pointing right. */
function drawArrow(ctx: Ctx): void {
  ctx.clearRect(0, 0, 20, 8);

  // Shaft.
  ctx.fillStyle = '#e8c98a';
  ctx.fillRect(3, 3, 11, 2);

  // Head.
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(14, 1);
  ctx.lineTo(20, 4);
  ctx.lineTo(14, 7);
  ctx.closePath();
  ctx.fill();

  // Fletching.
  ctx.fillStyle = '#ff5722';
  ctx.fillRect(0, 1, 4, 2);
  ctx.fillRect(0, 5, 4, 2);
  ctx.fillStyle = '#ffb03a';
  ctx.fillRect(1, 3, 3, 2);
}

interface SlimePalette {
  body: string;
  highlight: string;
  nucleus: string;
  ink: string;
  decoration: 'none' | 'crystal' | 'flame';
}

const SLIME_COLORS: Record<'default' | 'crystal' | 'ember', SlimePalette> = {
  default: {
    body: '#34d399',
    highlight: '#a7f3d0',
    nucleus: 'rgba(7, 59, 46, 0.35)',
    ink: '#0d1117',
    decoration: 'none',
  },
  crystal: {
    body: '#4dd6e8',
    highlight: '#bff8ff',
    nucleus: 'rgba(10, 50, 90, 0.35)',
    ink: '#071426',
    decoration: 'crystal',
  },
  ember: {
    body: '#f06a2a',
    highlight: '#ffd08a',
    nucleus: 'rgba(80, 20, 5, 0.35)',
    ink: '#1a0805',
    decoration: 'flame',
  },
};

function drawSlime(ctx: Ctx, palette: SlimePalette): void {
  ctx.clearRect(0, 0, 32, 32);

  // soft shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.beginPath();
  ctx.ellipse(16, 28, 10, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Theme decoration behind the blob (glow for crystal, flames for ember).
  if (palette.decoration === 'crystal') {
    const spikes: Array<[number, number, number]> = [
      [8, 10, 3],
      [16, 4, 4],
      [24, 10, 3],
    ];
    for (const [x, top, half] of spikes) {
      ctx.fillStyle = '#59f0ff';
      ctx.beginPath();
      ctx.moveTo(x - half, 12);
      ctx.lineTo(x, top);
      ctx.lineTo(x + half, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillRect(x, top + 2, 1, 4);
    }
  } else if (palette.decoration === 'flame') {
    const flames: Array<[number, number, number]> = [
      [9, 10, 4],
      [16, 3, 5],
      [23, 10, 4],
    ];
    for (const [x, top, half] of flames) {
      ctx.fillStyle = '#ff5a1f';
      ctx.beginPath();
      ctx.moveTo(x - half, 13);
      ctx.quadraticCurveTo(x - half * 0.4, top + 3, x, top);
      ctx.quadraticCurveTo(x + half * 0.4, top + 3, x + half, 13);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffc04a';
      ctx.beginPath();
      ctx.moveTo(x - 1.5, 12);
      ctx.quadraticCurveTo(x, top + 5, x + 1.5, 12);
      ctx.closePath();
      ctx.fill();
    }
  }

  // wobbly blob body
  ctx.fillStyle = palette.body;
  ctx.beginPath();
  ctx.moveTo(4, 22);
  ctx.quadraticCurveTo(3, 9, 16, 6);
  ctx.quadraticCurveTo(29, 9, 28, 22);
  ctx.quadraticCurveTo(27, 29, 16, 29);
  ctx.quadraticCurveTo(5, 29, 4, 22);
  ctx.closePath();
  ctx.fill();

  // highlight
  ctx.fillStyle = palette.highlight;
  ctx.beginPath();
  ctx.ellipse(12, 12, 4, 3, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // inner nucleus dots that hint at it can split
  ctx.fillStyle = palette.nucleus;
  circle(ctx, 13, 20, 2.2);
  ctx.fill();
  circle(ctx, 19, 20, 2.2);
  ctx.fill();

  // eyes
  ctx.fillStyle = '#ffffff';
  circle(ctx, 12, 15, 3);
  ctx.fill();
  circle(ctx, 20, 15, 3);
  ctx.fill();
  ctx.fillStyle = palette.ink;
  circle(ctx, 12.8, 15.4, 1.3);
  ctx.fill();
  circle(ctx, 20.8, 15.4, 1.3);
  ctx.fill();

  // grin
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(16, 19, 3.4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function drawSplitling(ctx: Ctx): void {
  drawSlime(ctx, SLIME_COLORS.default);
}

function drawCrystalSplitling(ctx: Ctx): void {
  drawSlime(ctx, SLIME_COLORS.crystal);
}

function drawEmberSplitling(ctx: Ctx): void {
  drawSlime(ctx, SLIME_COLORS.ember);
}

function drawCyberHero(ctx: Ctx): void {
  const ink = '#090d1c';
  const body = '#21243c';
  const bodyDark = '#111629';
  const scarf = '#ff3fbd';
  const shoe = '#090d1c';

  const drawFrame = (index: number) => {
    const ox = index * HERO_FRAME_SIZE;
    ctx.save();
    ctx.clearRect(ox, 0, 32, 32);

    const isRun = index >= 1 && index <= 4;
    const phase = isRun ? index - 1 : 0;
    const bob = isRun && phase % 2 === 1 ? 1 : 0;
    const hurt = index === 7;

    let footA = 26;
    let footB = 26;
    let offA = -6;
    let offB = 2;

    if (isRun) {
      const swing = [0, 2, 0, -2][phase] ?? 0;
      const lift = [0, 1, 0, 1][phase] ?? 0;
      offA = -6 + swing;
      offB = 2 - swing;
      footA = 26 - lift;
      footB = 26 - (1 - lift);
    } else if (index === 5) {
      // jump: feet tucked
      footA = 24;
      footB = 24;
      offA = -5;
      offB = 1;
    } else if (index === 6) {
      // fall: feet spread
      offA = -8;
      offB = 4;
    } else if (hurt) {
      footA = 25;
      footB = 25;
      offA = -8;
      offB = 4;
    }

    // shoes
    ctx.fillStyle = shoe;
    rounded(ctx, ox + 16 + offA, footA, 6, 4, 2);
    ctx.fill();
    rounded(ctx, ox + 16 + offB, footB, 6, 4, 2);
    ctx.fill();

    // courier jacket and luminous chest harness
    ctx.fillStyle = body;
    rounded(ctx, ox + 8, 7 + bob, 16, 20, 7);
    ctx.fill();
    ctx.fillStyle = bodyDark;
    rounded(ctx, ox + 8, 21 + bob, 16, 6, 5);
    ctx.fill();
    ctx.fillStyle = '#35f2ff';
    ctx.fillRect(ox + 10, 10 + bob, 2, 9);
    ctx.fillRect(ox + 20, 19 + bob, 3, 2);

    // scarf
    ctx.fillStyle = scarf;
    rounded(ctx, ox + 8, 16 + bob, 16, 4, 2);
    ctx.fill();
    ctx.fillRect(ox + 21, 18 + bob, 5, 3);

    // eyes
    ctx.fillStyle = '#111629';
    rounded(ctx, ox + 10, 10 + bob, 12, 6, 2); ctx.fill();
    ctx.fillStyle = '#35f2ff';
    ctx.fillRect(ox + 12, 12 + bob, 3, 2); ctx.fillRect(ox + 18, 12 + bob, 2, 2);

    if (hurt) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      [13, 20].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(ox + x - 1.6, 11 + bob);
        ctx.lineTo(ox + x + 1.6, 14.2 + bob);
        ctx.moveTo(ox + x + 1.6, 11 + bob);
        ctx.lineTo(ox + x - 1.6, 14.2 + bob);
        ctx.stroke();
      });
    } else {
      ctx.fillStyle = '#f8fbff';
    }

    // arms
    ctx.fillStyle = body;
    if (index === 5) {
      rounded(ctx, ox + 5, 10 + bob, 4, 8, 2);
      ctx.fill();
    } else {
      rounded(ctx, ox + 5, 15 + bob, 4, 7, 2);
      ctx.fill();
      rounded(ctx, ox + 23, 15 + bob, 4, 7, 2);
      ctx.fill();
    }

    // outline
    ctx.strokeStyle = 'rgba(36, 26, 18, 0.55)';
    ctx.lineWidth = 1;
    rounded(ctx, ox + 8, 7 + bob, 16, 20, 7);
    ctx.stroke();

    ctx.restore();
  };

  for (let i = 0; i < HERO_FRAME_COUNT; i++) drawFrame(i);
}

function drawHero(ctx: Ctx): void {
  const ink = '#241a12';
  const body = '#f7a83c';
  const bodyDark = '#d9842a';
  const scarf = '#ef476f';
  const shoe = '#2c2f3a';

  const drawFrame = (index: number) => {
    const ox = index * HERO_FRAME_SIZE;
    ctx.save();
    ctx.clearRect(ox, 0, 32, 32);

    const isRun = index >= 1 && index <= 4;
    const phase = isRun ? index - 1 : 0;
    const bob = isRun && phase % 2 === 1 ? 1 : 0;
    const hurt = index === 7;

    let footA = 26;
    let footB = 26;
    let offA = -6;
    let offB = 2;

    if (isRun) {
      const swing = [0, 2, 0, -2][phase] ?? 0;
      const lift = [0, 1, 0, 1][phase] ?? 0;
      offA = -6 + swing;
      offB = 2 - swing;
      footA = 26 - lift;
      footB = 26 - (1 - lift);
    } else if (index === 5) {
      // jump: feet tucked
      footA = 24;
      footB = 24;
      offA = -5;
      offB = 1;
    } else if (index === 6) {
      // fall: feet spread
      offA = -8;
      offB = 4;
    } else if (hurt) {
      footA = 25;
      footB = 25;
      offA = -8;
      offB = 4;
    }

    // shoes
    ctx.fillStyle = shoe;
    rounded(ctx, ox + 16 + offA, footA, 6, 4, 2);
    ctx.fill();
    rounded(ctx, ox + 16 + offB, footB, 6, 4, 2);
    ctx.fill();

    // body
    ctx.fillStyle = body;
    rounded(ctx, ox + 8, 7 + bob, 16, 20, 7);
    ctx.fill();
    ctx.fillStyle = bodyDark;
    rounded(ctx, ox + 8, 21 + bob, 16, 6, 5);
    ctx.fill();

    // scarf
    ctx.fillStyle = scarf;
    rounded(ctx, ox + 8, 16 + bob, 16, 4, 2);
    ctx.fill();
    ctx.fillRect(ox + 21, 18 + bob, 5, 3);

    // eyes
    ctx.fillStyle = '#ffffff';
    circle(ctx, ox + 13, 12.5 + bob, 2.9);
    ctx.fill();
    circle(ctx, ox + 20, 12.5 + bob, 2.9);
    ctx.fill();

    if (hurt) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      [13, 20].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(ox + x - 1.6, 11 + bob);
        ctx.lineTo(ox + x + 1.6, 14.2 + bob);
        ctx.moveTo(ox + x + 1.6, 11 + bob);
        ctx.lineTo(ox + x - 1.6, 14.2 + bob);
        ctx.stroke();
      });
    } else {
      ctx.fillStyle = ink;
      circle(ctx, ox + 14, 13.2 + bob, 1.3);
      ctx.fill();
      circle(ctx, ox + 21, 13.2 + bob, 1.3);
      ctx.fill();
    }

    // arms
    ctx.fillStyle = body;
    if (index === 5) {
      rounded(ctx, ox + 5, 10 + bob, 4, 8, 2);
      ctx.fill();
    } else {
      rounded(ctx, ox + 5, 15 + bob, 4, 7, 2);
      ctx.fill();
      rounded(ctx, ox + 23, 15 + bob, 4, 7, 2);
      ctx.fill();
    }

    // outline
    ctx.strokeStyle = 'rgba(36, 26, 18, 0.55)';
    ctx.lineWidth = 1;
    rounded(ctx, ox + 8, 7 + bob, 16, 20, 7);
    ctx.stroke();

    ctx.restore();
  };

  for (let i = 0; i < HERO_FRAME_COUNT; i++) drawFrame(i);
}

/* ------------------------------------------------------------------- entry */

/**
 * Pick the block set for a level theme. Each named theme gets its own art;
 * meadow / dusk keep the original grass and dirt.
 */
export function tileTexturesForTheme(theme?: string): { top: string; body: string } {
  switch (theme) {
    case 'cyberpunk':
      return { top: TEX.tileCyberTop, body: TEX.tileCyber };
    case 'fantasy':
      return { top: TEX.tileStoneTop, body: TEX.tileStone };
    case 'victory':
      return { top: TEX.tileVictoryTop, body: TEX.tileVictory };
    case 'cave':
      return { top: TEX.tileCrystalTop, body: TEX.tileCrystal };
    case 'inferno':
      return { top: TEX.tileInfernoTop, body: TEX.tileInferno };
    default:
      return { top: TEX.tileGrass, body: TEX.tileDirt };
  }
}

export function createGameTextures(scene: Phaser.Scene): void {
  makeCanvas(scene, TEX.tileDirt, 32, 32, drawDirt);
  makeCanvas(scene, TEX.tileGrass, 32, 32, drawGrassTop);
  makeCanvas(scene, TEX.tileStone, 32, 32, drawStone);
  makeCanvas(scene, TEX.tileStoneTop, 32, 32, drawStoneTop);
  makeCanvas(scene, TEX.tileVictory, 32, 32, drawVictoryTile);
  makeCanvas(scene, TEX.tileVictoryTop, 32, 32, drawVictoryTop);
  makeCanvas(scene, TEX.tileCrystal, 32, 32, drawCrystalTile);
  makeCanvas(scene, TEX.tileCrystalTop, 32, 32, drawCrystalTop);
  makeCanvas(scene, TEX.tileInferno, 32, 32, drawInfernoTile);
  makeCanvas(scene, TEX.tileInfernoTop, 32, 32, drawInfernoTop);
  makeCanvas(scene, TEX.tileCyber, 32, 32, drawCyberTile);
  makeCanvas(scene, TEX.tileCyberTop, 32, 32, drawCyberTop);
  makeCanvas(scene, TEX.tileOneway, 32, 32, drawOneway);
  makeCanvas(scene, TEX.spike, 32, 32, drawSpike);
  makeCanvas(scene, TEX.water, 32, 32, drawWater);
  makeCanvas(scene, TEX.waterTop, 32, 32, drawWaterTop);
  makeCanvas(scene, TEX.spring, 32, 32, drawSpring);
  makeCanvas(scene, TEX.platform, 96, 24, drawPlatform);
  makeCanvas(scene, TEX.crumble, 96, 24, drawCrumble);
  makeCanvas(scene, TEX.coin, 24, 24, drawCoin);
  makeCanvas(scene, TEX.goal, 32, 96, drawGoal);
  makeCanvas(scene, TEX.npc, 32, 32, drawNpc);
  makeCanvas(scene, TEX.npcFixer, 32, 32, (ctx) => drawCyberNpc(ctx, 1));
  makeCanvas(scene, TEX.npcMechanic, 32, 32, (ctx) => drawCyberNpc(ctx, 2));
  makeCanvas(scene, TEX.walker, 64, 32, drawWalker);
  makeCanvas(scene, TEX.goblin, 64, 32, drawGoblin);
  makeCanvas(scene, TEX.goblinCyber, 64, 32, drawCyberGoblin);
  makeCanvas(scene, TEX.crystalCrawler, 64, 32, drawCrystalCrawler);
  makeCanvas(scene, TEX.crystalCrawlerCyber, 64, 32, drawCyberCrystalCrawler);
  makeCanvas(scene, TEX.emberImp, 64, 32, drawEmberImp);
  makeCanvas(scene, TEX.bird, 64, 32, drawBird);
  makeCanvas(scene, TEX.arrow, 20, 8, drawArrow);
  makeCanvas(scene, TEX.splitling, 32, 32, drawSplitling);
  makeCanvas(scene, TEX.splitlingCrystal, 32, 32, drawCrystalSplitling);
  makeCanvas(scene, TEX.splitlingEmber, 32, 32, drawEmberSplitling);
  makeCanvas(scene, TEX.particle, 8, 8, (ctx) => {
    circle(ctx, 4, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });

  // Hero and walker are strips, so we slice them into frames manually.
  makeCanvas(scene, TEX.hero, HERO_FRAME_SIZE * HERO_FRAME_COUNT, HERO_FRAME_SIZE, (ctx) => {
    drawHero(ctx);
  });
  makeCanvas(scene, TEX.heroCyber, HERO_FRAME_SIZE * HERO_FRAME_COUNT, HERO_FRAME_SIZE, (ctx) => {
    drawCyberHero(ctx);
  });
  addStripFrames(scene, TEX.hero, HERO_FRAME_COUNT, HERO_FRAME_SIZE);
  addStripFrames(scene, TEX.heroCyber, HERO_FRAME_COUNT, HERO_FRAME_SIZE);

  addStripFrames(scene, TEX.walker, 2, 32);
  addStripFrames(scene, TEX.goblin, 2, 32);
  addStripFrames(scene, TEX.crystalCrawler, 2, 32);
  addStripFrames(scene, TEX.emberImp, 2, 32);
  addStripFrames(scene, TEX.bird, 2, 32);
}

function addStripFrames(scene: Phaser.Scene, key: string, count: number, size: number): void {
  const texture = scene.textures.get(key);
  if (texture.frameTotal > 1) return;
  for (let i = 0; i < count; i++) {
    texture.add(i, 0, i * size, 0, size, size);
  }
}
