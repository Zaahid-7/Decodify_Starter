/**
 * Pure logic for the Splitling mechanic — no Phaser, unit-testable in Node.
 */

export const SPLITLING_MIN_SIZE = 1;
export const SPLITLING_MAX_SIZE = 3;

/** Clamp any input to a legal size. Non-numbers fall back to the largest. */
export function clampSplitlingSize(size: number): number {
  if (!Number.isFinite(size)) return SPLITLING_MAX_SIZE;
  return Math.max(SPLITLING_MIN_SIZE, Math.min(SPLITLING_MAX_SIZE, Math.round(size)));
}

/** Pure: sizes of the children spawned when a Splitling of `size` is stomped. */
export function splitChildSizes(size: number): number[] {
  const s = clampSplitlingSize(size);
  return s > SPLITLING_MIN_SIZE ? [s - 1, s - 1] : [];
}
