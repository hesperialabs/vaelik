import { expect, type Page } from '@playwright/test';

export async function open(page: Page, path: string) {
  await page.goto(path);
  await page.locator('html.smooth-links').waitFor({ state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() => page.locator('.detail-world canvas').evaluate((el) => (el as HTMLCanvasElement).width))
    .toBeGreaterThan(300);
}

export async function openAutoplay(page: Page, route: string) {
  const start = Date.now();
  await page.clock.install({ time: new Date(start) });
  await page.clock.pauseAt(new Date(start + 180000));
  await open(page, route);
  await page.clock.runFor(40);
  await expect(page.locator('.detail-stage')).toHaveCSS('position', 'relative');
  await expect(page.locator('.detail-player, .detail-controls, .story-player, .detail-stage .next-section')).toHaveCount(0);
}

export async function advance(page: Page, ms: number, phase: string) {
  await page.clock.fastForward(ms - 80);
  await page.clock.runFor(80);
  await expect(page.locator('.detail-stage')).toHaveAttribute('data-phase', phase);
}
