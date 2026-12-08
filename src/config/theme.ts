import type { Theme, ThemeName } from '@/types';

/**
 * Visual themes. A level picks one with `"theme": "cave"`.
 *
 * Colours are plain numbers so you can pass them straight to Phaser.
 * Add a theme here and it is instantly usable in any level JSON.
 */
export const THEMES: Record<ThemeName, Theme> = {
  cyberpunk: {
    label: 'NEON DISTRICT',
    sky: 0x080817,
    hillFar: 0x17132e,
    hillNear: 0x101326,
    cloud: 0xff3fbd,
    accent: 0x35f2ff,
  },
  // TODO(workshop): add your own theme here (challenge 7).
  meadow: {
    sky: 0x7dc4e8,
    hillFar: 0x9fd39a,
    hillNear: 0x6fb56a,
    cloud: 0xf6fbff,
    accent: 0x3f8f4a,
  },
  cave: {
    label: 'Crystal Cavern',
    sky: 0x0a1024,      // Deep cave darkness
    hillFar: 0x18224a,  // Distant crystal walls
    hillNear: 0x241a45,  // Near violet rock
    cloud: 0x6fe3ff,    // Glowing crystal mist
    accent: 0x59f0ff,   // Cyan crystal light
  },
  dusk: {
    sky: 0x3b2b57,
    hillFar: 0x5b3f74,
    hillNear: 0x7c4f7e,
    cloud: 0xf0b8a8,
    accent: 0xe38f5c,
  },
  victory: {
    label: 'Red-Green 16th Dec',
    sky: 0x006a4e,      // Deep bottlegreen sky
    hillFar: 0x00553f,  // Dark green background hills
    hillNear: 0x1a3c26, // Forest green foreground
    cloud: 0xe8f5e9,    // Soft white clouds
    accent: 0xf42a41,   // Victory red sun
  },
  fantasy: {
    label: 'Enchanted Night',
    sky: 0x071a2b,      // Moonlit night sky
    hillFar: 0x17354a,  // Distant castle / mountain silhouettes
    hillNear: 0x183326, // Forested foreground
    cloud: 0xb9c7d9,    // Pale moon clouds
    accent: 0xf2c94c,   // Torch / rune gold
  },
  inferno: {
    label: 'Volcano Inferno',
    sky: 0x2b0d0d,      // Deep red, ash-choked sky
    hillFar: 0x3d1412,  // Distant volcano ridges
    hillNear: 0x1c1c21, // Charcoal basalt foreground
    cloud: 0x651f18,    // Smoke clouds
    accent: 0xff5722,   // Fiery orange lava glow
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}
