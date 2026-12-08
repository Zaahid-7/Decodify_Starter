import { expect, test, type Page } from '@playwright/test';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

async function activeScenes(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    return (game?.scene.getScenes(true) ?? []).map((scene: any) => scene.scene.key as string);
  });
}

async function bootToTitle(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => Boolean((window as { __DECODIFY__?: unknown }).__DECODIFY__));
  await page.waitForTimeout(700);
  await expect.poll(() => activeScenes(page)).toContain('Title');
}

test('R restarts, Esc pauses/resumes, M mutes, U unlocks all', async ({ page }) => {
  const errors = collectErrors(page);
  await bootToTitle(page);

  // Start a level directly.
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    game.scene.start('Game', { levelId: '1-3' });
  });
  await page.waitForFunction(
    () => (window as { __DECODIFY__?: any }).__DECODIFY__.scene.isActive('Game'),
    null,
    { timeout: 8000 },
  );
  await page.waitForTimeout(300);

  // M: mute toggle persists.
  await page.keyboard.press('M');
  expect(
    await page.evaluate(() => localStorage.getItem('decodify.muted.v1')),
  ).toBe('1');
  await page.keyboard.press('M');
  expect(
    await page.evaluate(() => localStorage.getItem('decodify.muted.v1')),
  ).toBe('0');

  // R: restart current level.
  await page.keyboard.press('R');
  await page.waitForTimeout(400);
  expect(await activeScenes(page)).toContain('Game');

  // Esc: pause + resume.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  expect(await activeScenes(page)).toContain('Pause');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  expect(await activeScenes(page)).not.toContain('Pause');

  // U on Level Select: unlock everything.
  await page.evaluate(() => {
    const game = (window as { __DECODIFY__?: any }).__DECODIFY__;
    game.scene.stop('Game');
    game.scene.start('LevelSelect');
  });
  await page.waitForTimeout(300);

  // Clear unlocks first (we may have played levels above).
  await page.evaluate(() => {
    const raw = localStorage.getItem('decodify.save.v1');
    const save = raw ? JSON.parse(raw) : {};
    save.unlocked = ['1-1'];
    localStorage.setItem('decodify.save.v1', JSON.stringify(save));
  });
  await page.keyboard.press('U');
  await page.waitForTimeout(300);

  const unlocked = await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('decodify.save.v1') ?? '{}');
    return save.unlocked ?? [];
  });
  expect(unlocked).toEqual(expect.arrayContaining(['1-1', '1-2', '1-3', '1-4']));

  expect(errors, errors.join('\n')).toEqual([]);
});
