import { test, expect, type Page } from '@playwright/test';
import { files } from '../lib/site';
import { packages } from '../lib/platforms';
import { advance, open, openAutoplay } from './autoplay';

async function expectDocked(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const actual = document.querySelector('.flying-prompt')!.getBoundingClientRect();
        const slot = document.querySelector('.prompt-slot')!.getBoundingClientRect();
        return Math.max(
          ...(['top', 'left', 'width', 'height'] as const).map((key) => Math.abs(actual[key] - slot[key]))
        );
      })
    )
    .toBeLessThan(2.5);
}

async function selectPlatform(page: Page, os: string) {
  await page.locator('.install-platforms a[href="#' + os + '"]').click();
  await expect(page.locator('.launch-stage')).toHaveAttribute('data-platform', os);
  await page.clock.runFor(52);
}

for (const [os, agent] of [
  ['mac', 'Macintosh; Intel Mac OS X 10_15_7'],
  ['win', 'Windows NT 10.0; Win64; x64'],
  ['linux', 'X11; Linux x86_64'],
  ['ios', 'iPhone; CPU iPhone OS 18_0 like Mac OS X'],
  ['android', 'Linux; Android 15; Pixel 7'],
] as const) {
  test.describe('Downloads on ' + os, () => {
    test.use({ userAgent: 'Mozilla/5.0 (' + agent + ')' });
    test('plays the detected platform once on arrival without a click', async ({ page }) => {
      const mobile = os === 'ios' || os === 'android';
      if (mobile) await page.setViewportSize({ width: 390, height: 844 });
      await openAutoplay(page, '/en/download');
      const stage = page.locator('.launch-stage');
      await expect(stage).toHaveAttribute('data-platform', os);
      await expect(stage).toHaveAttribute('data-phase', mobile ? 'app' : 'package');
      await expect(page.locator('.install-platforms [aria-current]')).toHaveAttribute('href', '#' + os);
      await advance(page, 3500, mobile ? 'store' : 'digest');
      await advance(page, 2800, mobile ? 'sync' : 'key');
      await advance(page, 4100, mobile ? 'paired' : 'prompt');
      await advance(page, 3200, mobile ? 'paired' : 'prompt');
      await expect(page).toHaveURL(/\/en\/download$/);
      expect(await page.evaluate(() => scrollY)).toBe(0);
    });
  });
}

test('Downloads plays a direct link, ignores scrolling and replays the active platform', async ({ page }) => {
  await openAutoplay(page, '/es/descargar#linux');
  const artifact = page.locator('a[data-release]');
  await expect(artifact).toBeInViewport({ ratio: 1 });
  await expect(artifact).toHaveAttribute('href', files + packages.linux.file);
  await advance(page, 250, 'package');
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await advance(page, 900, 'package');
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await advance(page, 120, 'package');
  await expect(page.locator('.first-shell')).toHaveAttribute('inert', '');

  await advance(page, 2800, 'digest');
  await expect(page.locator('.check-confirm')).toHaveCSS('opacity', '1');
  const mark = page.locator('.key-check code').first();
  await expect(mark).toContainText(packages.linux.digest.slice(0, 6));
  await page.getByRole('button', { name: 'ARM64' }).click();
  await expect(artifact).toHaveAttribute('href', files + packages.arm.file);
  await expect(mark).toContainText(packages.arm.digest.slice(0, 6));
  const guide = page.locator('.package-info summary');
  await guide.press('Enter');
  await expect(page.locator('.digest code')).toBeVisible();
  await expect(page.locator('.digest code')).toHaveText(packages.arm.digest);
  await expect(page.locator('.package-file')).toHaveText(packages.arm.file);
  await expect(page.locator('.package-sheet .link')).toHaveAttribute('href', files + 'SHA256SUMS');
  await page.keyboard.press('Escape');
  await expect(guide).toBeFocused();
  await expect(page.locator('.package-sheet')).toBeHidden();

  await advance(page, 2300, 'key');
  await advance(page, 4100, 'prompt');
  await expect(page.locator('.first-shell')).not.toHaveAttribute('inert', '');
  await expect(page.locator('.shell-actions a')).toHaveAttribute('href', '/es/desde-termius');
  await expectDocked(page);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await advance(page, 11500, 'prompt');
  await expectDocked(page);
  await expect(artifact).toBeInViewport({ ratio: 1 });
  await selectPlatform(page, 'linux');
  await advance(page, 300, 'package');
  await expect(page.locator('.first-shell')).toHaveAttribute('inert', '');
  await expect(artifact).toHaveAttribute('href', files + packages.arm.file);
  await advance(page, 3570, 'digest');
});

test('switching devices interrupts the previous film and gives each platform its own ending', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openAutoplay(page, '/en/download#ios');
  await expect(page.locator('.launch-stage')).toHaveAttribute('data-phase', 'app');
  await expect(page.locator('.key-check')).toHaveCount(0);
  await advance(page, 3600, 'store');
  await expect(page.locator('.setup-phone')).toHaveCSS('opacity', '1');
  await expect(page.locator('.setup-glass')).toContainText('App Store');
  await advance(page, 2600, 'sync');
  await expect(page.locator('.setup-trust')).toHaveCSS('opacity', '1');
  await selectPlatform(page, 'android');
  await advance(page, 3600, 'store');
  await expect(page.locator('.setup-glass')).toContainText('Google Play');
  await advance(page, 6640, 'paired');
  await expect(page.locator('.setup-success')).toHaveCSS('opacity', '1');
  await page.locator('.package-info summary').click();
  await expect(page.locator('.package-sheet li')).toHaveCount(3);
  await page.locator('.sheet-close').click();
  await expect(page.locator('.package-sheet')).toBeHidden();
  await selectPlatform(page, 'mac');
  await advance(page, 2600, 'digest');
  await expect(page.locator('a[data-release]')).toHaveAttribute('href', files + packages.mac.file);
  await selectPlatform(page, 'win');
  await advance(page, 320, 'package');
  await expect(page.locator('a[data-release]')).toHaveAttribute('href', files + packages.win.file);
  await advance(page, 3650, 'digest');
  await expect(page.locator('.key-check code').first()).toContainText(packages.win.digest.slice(0, 6));
  await advance(page, 6400, 'prompt');
  await expectDocked(page);
  await page.locator('.shell-actions a').click();
  await expect(page).toHaveURL(/\/en\/from-termius$/);
});

test('Migration automatically imports web-1 once while the page scrolls freely', async ({ page }) => {
  await openAutoplay(page, '/es/desde-termius');
  const stage = page.locator('.transfer-stage');
  const fields = page.locator('.transfer-copy .transfer-data b');
  const result = page.locator('.host-response');
  await expect(stage).toHaveAttribute('data-host', 'web-1');
  await expect(stage).toHaveAttribute('data-phase', 'source');
  await expect(page.locator('.sample-hosts [aria-pressed=true]')).toHaveText('web-1');
  await expect(page.locator('.detail-action')).toHaveAttribute('href', '/es/descargar');
  await expect(fields.first()).toHaveCSS('opacity', '0');
  expect(await page.locator('#compare').evaluate((el) => el.getBoundingClientRect().top - innerHeight)).toBeLessThan(2);
  await page.locator('#compare').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  const y = await page.evaluate(() => scrollY);
  expect(y).toBeGreaterThan(0);
  await expect(page.locator('.savings-plans')).toBeInViewport();
  await advance(page, 5750, 'copy');
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await expect(fields.first()).toHaveCSS('opacity', '1');
  await expect(fields.last()).toHaveCSS('opacity', '0');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await advance(page, 2550, 'review');
  await expect(fields.last()).toHaveCSS('opacity', '1');
  await expect(page.locator('.detail-caption')).toContainText('El túnel viaja contigo');
  await advance(page, 3350, 'verify');
  await expect(page.locator('.transfer-proof .transfer-state')).toHaveCSS('opacity', '1');
  await expect(page.locator('.transfer-steps')).toContainText('Huella confirmada');
  await expect(result).toHaveCSS('opacity', '0');
  await advance(page, 2250, 'connect');
  await expect(page.locator('.typed-hostname')).toHaveText(/^hostn?$/);
  await expect(result).toHaveCSS('opacity', '0');
  await advance(page, 2400, 'connect');
  await expect(page.locator('.typed-hostname')).toHaveText('hostname');
  await expect(result).toHaveCSS('opacity', '1');
  await expect(result).toHaveText('web-1');
  await expect(page.locator('.transfer-source .transfer-state')).toContainText('Original intacto');
  await advance(page, 4000, 'connect');
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('each host starts its own migration, replacing or replaying the previous one', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openAutoplay(page, '/es/desde-termius');
  const stage = page.locator('.transfer-stage');
  const fields = page.locator('.transfer-copy .transfer-data b');
  const result = page.locator('.host-response');
  const caption = page.locator('.detail-caption');
  async function choose(name: string) {
    const button = page.locator('.sample-hosts').getByRole('button', { name });
    await button.click();
    // Before even the first tick, the new host must not announce the old result.
    await expect(stage).toHaveAttribute('data-phase', 'source');
    await expect(caption).toContainText('Importar ' + name);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(stage).toHaveAttribute('data-host', name);
    await advance(page, 240, 'source');
    await expect(page.locator('.transfer-source b').first()).toHaveText(name);
    await expect(fields.first()).toHaveCSS('opacity', '0');
    await expect(result).toHaveCSS('opacity', '0');
    await expect(page.locator('.typed-hostname')).toBeEmpty();
  }
  await advance(page, 8200, 'review');
  await choose('bastion');
  await advance(page, 8000, 'review');
  await expect(caption).toHaveAttribute('data-warning', 'true');
  await expect(caption).toContainText('Revisa los saltos');
  await expect(fields).toHaveText(['bastion', 'bastion.example.com', 'ops', '22']);
  await advance(page, 3400, 'verify');
  await expect(page.locator('.transfer-steps')).toContainText('Saltos configurados');
  await advance(page, 4600, 'connect');
  await expect(caption).toContainText('bastion responde');
  await expect(result).toHaveCSS('opacity', '1');
  await choose('lab-mosh');
  await advance(page, 8000, 'review');
  await expect(caption).toContainText('Activa Mosh');
  await expect(fields).toHaveText(['lab-mosh', 'lab.example.com', 'lab', '22']);
  await advance(page, 8100, 'connect');
  await expect(caption).toContainText('lab-mosh responde');
  await expect(result).toHaveText('lab-mosh');
  await choose('lab-mosh');
  await advance(page, 2400, 'copy');
  await choose('web-1');
  await advance(page, 8100, 'review');
  await expect(caption).toHaveAttribute('data-warning', 'false');
  await expect(caption).toContainText('El túnel viaja contigo');
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('the 12-month comparison applies the selected rate, seat count and two prepaid months', async ({ page }) => {
  await open(page, '/en/from-termius#compare');
  const amount = page.locator('.saving-amount .sr-only');
  const totals = page.locator('.bill-row dd:first-of-type');
  const percentage = page.locator('.savings-percent');
  const plans = page.locator('.savings-plans');
  const seats = page.locator('#seats');
  await expect(seats).toHaveValue('25');
  await expect(amount).toHaveText('$3,500');
  await expect(totals).toHaveText(['$6,000', '$2,500']);
  await expect(percentage).toHaveText('58.3%');
  await page.locator('[data-period=month]').click();
  await expect(amount).toHaveText('$3,000');
  await expect(percentage).toHaveText('50%');
  await expect(totals).toHaveText(['$6,000', '$3,000']);
  await page.getByRole('slider', { name: 'Team size' }).press('Home');
  await expect(seats).toHaveValue('1');
  await plans.getByText('Pro').click();
  await expect(totals).toHaveText(['$120', '$60']);
  await page.getByRole('button', { name: 'Add user' }).click();
  await page.locator('[data-period=year]').click();
  await expect(amount).toHaveText('$140');
  await expect(totals).toHaveText(['$240', '$100']);
  await plans.getByText('Starter').click();
  await expect(totals).toHaveText(['$0', '$0']);
  await expect(amount).toHaveText('$0');
  await expect(percentage).toHaveCount(0);
  await expect(page.locator('.savings-billing .period-switch')).toHaveCount(0);
  await expect(page.locator('.bill-track i').last()).toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)');
  await plans.getByText('Business').click();
  await expect(totals).toHaveText(['$720', '$300']);
  await page.locator('.annual-rates summary').click();
  await expect(page.locator('.annual-rates tbody td:last-child')).toHaveText(['$0', '$70', '$140', '$210']);
  await page.locator('.savings-heading a').click();
  await expect(page).toHaveURL(/#import$/);
  await expect(page.locator('.import-panel')).toBeInViewport();
});

test('invalid counts never yield a saving or a quote, and Enterprise keeps valid inputs', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page, '/es/desde-termius#compare');
  const amount = page.locator('.saving-amount .sr-only');
  const quote = page.locator('.savings-context .link');
  const seats = page.locator('#seats');
  await page.locator('.savings-plans').getByText('Business').click();
  for (const n of ['', '0', '1.5', '10001']) {
    await seats.fill(n);
    await expect(seats).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#seats-error')).toBeVisible();
    await expect(amount).toHaveText('—');
    await expect(quote).toHaveCount(0);
  }
  await seats.fill('10000');
  await expect(amount).toHaveText('$2.100.000');
  await expect(page.locator('.savings-percent')).toContainText('58,3');
  expect(
    await page.locator('.migration-calculator').evaluate((el) => el.scrollWidth - el.clientWidth)
  ).toBeLessThanOrEqual(1);
  await seats.fill('40');
  await page.locator('[data-period=month]').click();
  await expect(amount).toHaveText('$7.200');
  await quote.click();
  await expect(page).toHaveURL(/\/es\/enterprise\?seats=40&period=month&quote=custom#calculator$/);
  await expect(seats).toHaveValue('40');
  await expect(page.locator('.quote-switch input')).toBeChecked();
  await expect(page.locator('[data-period=month]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#quote').fill('9600');
  await expect(page.locator('.calc-result strong')).toHaveText('$400');
});

test('reduced motion skips straight to the chosen device and keeps migration hosts keyboard accessible', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, '/es/descargar#mac');
  await expect(page.locator('.detail-player')).toHaveCount(0);
  await expect(page.locator('.launch-stage')).toHaveAttribute('data-phase', 'prompt');
  await page.locator('.install-platforms a[href="#mac"]').press('Enter');
  await expect(page.locator('.launch-stage')).toHaveAttribute('data-phase', 'prompt');
  await expectDocked(page);
  await page.locator('.install-platforms a[href="#ios"]').press('Enter');
  await expect(page.locator('.setup-success')).toHaveCSS('opacity', '1');
  await open(page, '/es/desde-termius');
  await expect(page.locator('.detail-controls')).toHaveCount(0);
  await expect(page.locator('.detail-stage')).toHaveCSS('position', 'relative');
  await expect(page.locator('.detail-caption')).toContainText('web-1 responde');
  const y = await page.evaluate(() => scrollY);
  for (const [name, key] of [['bastion', 'Enter'], ['lab-mosh', 'Space']]) {
    const button = page.locator('.sample-hosts').getByRole('button', { name });
    await button.press(key);
    await expect(button).toBeFocused();
    await expect(page.locator('.detail-stage')).toHaveAttribute('data-phase', 'connect');
    await expect(page.locator('.detail-caption')).toContainText(name + ' responde');
    await expect(page.locator('.host-response')).toHaveCSS('opacity', '1');
    expect(await page.evaluate(() => scrollY)).toBe(y);
  }
});

test('landscape phones keep the primary action and the picture together', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openAutoplay(page, '/es/descargar#linux');
  await expect(page.locator('.download-action')).toBeInViewport({ ratio: 1 });
  await selectPlatform(page, 'linux');
  await advance(page, 10500, 'prompt');
  await expect(page.locator('.first-shell')).toHaveCSS('opacity', '1');
  await expect(page.locator('.first-shell')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await open(page, '/en/from-termius');
  await page.clock.runFor(60);
  await expect(page.locator('.detail-controls')).toHaveCount(0);
  await expect(page.locator('.sample-hosts')).toBeInViewport({ ratio: 1 });
  await advance(page, 16500, 'connect');
  await expect(page.locator('.transfer-shell')).toHaveCSS('opacity', '1');
  await expect(page.locator('.transfer-shell')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.detail-action')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => scrollY)).toBe(0);
});
