import { describe, expect, it } from 'vitest';
import {
  clampSplitlingSize,
  SPLITLING_MAX_SIZE,
  SPLITLING_MIN_SIZE,
  splitChildSizes,
} from '@/entities/enemies/splitting';

describe('clampSplitlingSize', () => {
  it('clamps to the legal range and rounds', () => {
    expect(clampSplitlingSize(0)).toBe(SPLITLING_MIN_SIZE);
    expect(clampSplitlingSize(99)).toBe(SPLITLING_MAX_SIZE);
    expect(clampSplitlingSize(1.4)).toBe(1);
    expect(clampSplitlingSize(1.5)).toBe(2);
    expect(clampSplitlingSize(-3)).toBe(SPLITLING_MIN_SIZE);
  });

  it('falls back to the largest size for non-numbers', () => {
    expect(clampSplitlingSize(Number.NaN)).toBe(SPLITLING_MAX_SIZE);
    expect(clampSplitlingSize(Number.POSITIVE_INFINITY)).toBe(SPLITLING_MAX_SIZE);
  });
});

describe('splitChildSizes', () => {
  it('size 1 pops with no children', () => {
    expect(splitChildSizes(1)).toEqual([]);
  });

  it('size N (N>1) splits into two size N-1 children', () => {
    expect(splitChildSizes(2)).toEqual([1, 1]);
    expect(splitChildSizes(3)).toEqual([2, 2]);
  });

  it('clamps out-of-range sizes first', () => {
    expect(splitChildSizes(0)).toEqual([]); // clamps to size 1
    expect(splitChildSizes(99)).toEqual([2, 2]); // clamps to size 3
    expect(splitChildSizes(Number.NaN)).toEqual([2, 2]);
  });

  it('full recursion: one size-3 yields four size-1 pops', () => {
    // size3 -> two size2 -> each two size1
    let slimes = [3];
    let pops = 0;
    let splits = 0;
    while (slimes.length > 0) {
      const next: number[] = [];
      for (const size of slimes) {
        const children = splitChildSizes(size);
        if (children.length === 0) pops += 1;
        else {
          splits += 1;
          next.push(...children);
        }
      }
      slimes = next;
    }
    expect(splits).toBe(3); // one size-3 + two size-2 bursts
    expect(pops).toBe(4); // four size-1 pops
  });
});
