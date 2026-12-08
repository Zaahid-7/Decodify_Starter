import type { Theme, ThemeName } from '@/types';

/**
 * Visual themes. A level picks one with `"theme": "cave"`.
 *
 * Colours are plain numbers so you can pass them straight to Phaser.
 * Add a theme here and it is instantly usable in any level JSON.
 */
export const THEMES: Record<ThemeName, Theme> = {
  // TODO(workshop): add your own theme here (challenge 7).
  meadow: {
    sky: 0x7dc4e8,
    hillFar: 0x9fd39a,
    hillNear: 0x6fb56a,
    cloud: 0xf6fbff,
    accent: 0x3f8f4a,
  },
  cave: {
    sky: 0x191a2b,
    hillFar: 0x2b2d46,
    hillNear: 0x3a3d5c,
    cloud: 0x4b4e73,
    accent: 0x8f7bd8,
  },
  dusk: {
    sky: 0x3b2b57,
    hillFar: 0x5b3f74,
    hillNear: 0x7c4f7e,
    cloud: 0xf0b8a8,
    accent: 0xe38f5c,
  },
  victory: {
    sky: 0x006a4e,      // Deep Bottlegreen Sky
    hillFar: 0x004f3a,  // Dark Green Background Hills
    hillNear: 0x1a3c26, // Forest Green Foreground Hills
    cloud: 0xe8f5e9,    // Soft White Clouds
    accent: 0xf42a41,   // Victory Red Sun Accent
  },
  fantasy: {
    sky: 0x071a2b,      // Moonlit night sky
    hillFar: 0x17354a,  // Distant castle / mountain silhouettes
    hillNear: 0x183326, // Forested foreground
    cloud: 0xb9c7d9,    // Pale moon clouds
    accent: 0xf2c94c,   // Torch / rune gold
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}
