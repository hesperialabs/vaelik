import { expect, test, type Page } from '@playwright/test';
import { platforms } from '../lib/platforms';

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('html.smooth-links')).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
}

test('the sync sequence begins on entry, can be interrupted and finishes on five devices', async ({ page }) => {
  await open(page, '/en');
  const count = page.locator('.sync-count');
  const orbit = page.locator('.orbit');
  await expect(count).toHaveText('0/5');
  await page.locator('#sync').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
  await expect(count).toHaveText('1/5');
  await expect(orbit.locator('.mac .sync-check')).toHaveCSS('opacity','1');
  await expect(orbit.locator('.ios .sync-check')).toHaveCSS('opacity','0');
  await orbit.getByRole('button',{ name:'Sync from iOS' }).click();
  await expect(page.locator('.sync-status')).toContainText('From iOS');
  await expect(orbit.locator('.ios .sync-check')).toHaveCSS('opacity','1');
  await expect(orbit.locator('.mac .sync-check')).toHaveCSS('opacity','0');
  await expect(count).toHaveText('5/5');
  await expect(page.locator('.sync-status [role=status]')).toContainText('Synced from iOS');
  for (const { id } of platforms) await expect(orbit.locator('.' + id + ' .sync-check')).toHaveCSS('opacity','1');
  await page.getByRole('button',{name:'Replay sync'}).press('Enter');
  await expect(count).toHaveText('1/5');
  await expect(orbit.locator('.ios')).toHaveAttribute('data-origin','true');
});

test('the five vault buttons stay separate from download links with reduced motion', async ({ page }) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({ width:320, height:700 });
  await open(page, '/es#sync');
  const orbit = page.locator('.orbit');
  await expect(page.locator('.sync-count')).toHaveText('5/5');
  for (const { id, name } of platforms) {
    const source = orbit.getByRole('button',{name:'Sincronizar desde ' + name});
    await source.press('Enter');
    await expect(source).toBeFocused();
    await expect(orbit.locator('.' + id)).toHaveAttribute('data-origin','true');
    await expect(page.locator('.sync-status [role=status]')).toContainText('Sincronizado desde ' + name);
    await expect(page.locator('.sync-count')).toHaveText('5/5');
    await expect(page.locator('.platform-list').getByRole('link',{name})).toHaveAttribute('href','/es/descargar#' + id);
    await expect(page).toHaveURL(/\/es#sync$/);
  }
  await page.locator('.platform-list').getByRole('link',{name:'Linux'}).click();
  await expect(page).toHaveURL(/\/es\/descargar#linux$/);
  await expect(page.locator('.install-card h2')).toContainText('Linux');
});

test('annual billing animates the actual totals and displays the monthly equivalents', async ({ page }) => {
  await open(page, '/en#pricing');
  const period = page.locator('#pricing .period-switch');
  const prices = page.locator('.plan-price strong');
  const schedule = page.locator('.payment-schedule');
  await expect(schedule).toHaveAttribute('data-visible','true');
  await expect(schedule.locator('i')).toHaveCount(12);
  await expect(schedule.locator('[data-included=true]')).toHaveCount(0);
  await expect(schedule).toHaveText('12 monthly payments');
  await expect(prices).toHaveText(['$0','$5','$10','$15']);
  await period.locator('[data-period=year]').click();
  await expect(period.locator('[data-period=year]')).toHaveAttribute('aria-pressed','true');
  await expect(prices).toHaveText(['$0','$50','$100','$150']);
  await expect(schedule).toHaveText('One annual payment');
  await expect(schedule.locator('i[data-included=true]')).toHaveCount(2);
  await expect(page.locator('.price-reference')).toHaveText([/\$60$/, /\$120$/, /\$180$/]);
  await expect(page.locator('.plan-note b')).toHaveText(['Save $10','Save $20','Save $30']);
  await expect(page.locator('[data-plan=Sync] .plan-note')).toContainText('$4.17/mo');
  await expect(page.locator('[data-plan=Enterprise] .plan-note')).toContainText('$12.50/mo');
  await page.locator('[data-plan=Sync] button').click();
  await expect(page.locator('.billing-months span')).toHaveCount(12);
  await expect(page.locator('.billing-months span[data-free=true]')).toHaveText(['11','12']);
  await page.keyboard.press('Escape');
  await expect(prices.last()).toHaveCSS('animation-name','price-shift');
  await period.locator('[data-period=month]').click();
  await expect(page.locator('.plan-note b')).toHaveCount(0);
  await expect(page.locator('.price-reference')).toHaveCount(0);
  await expect(schedule.locator('[data-included=true]')).toHaveCount(0);
  await expect(prices).toHaveText(['$0','$5','$10','$15']);
  await page.setViewportSize({ width:390, height:844 });
  await page.locator('[data-plan=Team]').evaluate(el => el.scrollIntoView({ behavior: 'instant', block:'center' }));
  await expect(period).toBeInViewport({ ratio:1 });
  await period.locator('[data-period=year]').click();
  await expect(prices.nth(2)).toHaveText('$100');
  await expect(prices.nth(2)).toBeInViewport();
  await period.locator('[data-period=month]').click();
  await expect(page.locator('[data-plan=Enterprise] a')).toHaveAttribute('href','/en/enterprise?period=month#calculator');
});

test('the emblem becomes a wolf, jumps once and can be replayed without moving the download link', async ({page}) => {
  await open(page,'/en');
  const wolf = page.locator('.closing .wolf');
  const download = page.locator('.closing .button');
  await expect(wolf).toHaveAttribute('data-motion','waiting');
  await page.locator('.closing').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await expect(wolf).toHaveAttribute('data-motion','leaping');
  await expect(wolf.locator('.wolf-frames')).toHaveCSS('animation-name','wolf-stride');
  const start = await download.boundingBox();
  await expect(wolf).toHaveAttribute('data-motion','landed');
  const end = await download.boundingBox();
  const pet = await wolf.boundingBox();
  expect(end).toEqual(start);
  expect(pet!.x - end!.x - end!.width).toBeGreaterThan(0);
  expect(pet!.x - end!.x - end!.width).toBeLessThan(32);
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await expect(wolf).not.toBeInViewport();
  await wolf.scrollIntoViewIfNeeded();
  await expect(wolf).toHaveAttribute('data-motion','landed');
  await wolf.press('Enter');
  await expect(wolf).toHaveAttribute('data-motion','leaping');
  await expect(wolf).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.closing .wolf-hello')).toHaveText('I’m here!');
  await wolf.click();
  await download.click();
  await expect(page).toHaveURL(/\/en\/download$/);
});

test('on small screens with reduced motion the wolf greets immediately, with no sprite download', async ({ page })=>{
  await page.setViewportSize({width:320,height:568});
  await page.emulateMedia({reducedMotion:'reduce'});
  const atlas: string[] = [];
  page.on('request',r=>{if (r.url().endsWith('/brand/wolf-leap.webp')) atlas.push(r.url());});
  await open(page,'/es/enterprise#download-vaelik');
  const wolf = page.locator('.closing .wolf');
  await expect(wolf).toHaveAttribute('data-motion','landed');
  await expect(wolf.locator('.wolf-portrait')).toHaveCSS('opacity','1');
  await expect(wolf.locator('.wolf-frames')).toHaveCount(0);
  await wolf.click();
  await expect(page.locator('.closing .wolf-hello')).toHaveText('¡Aquí estoy!');
  await expect(page.locator('.closing .wolf-hello')).toBeInViewport({ratio:1});
  expect(atlas).toEqual([]);
  await page.locator('.closing .button').click();
  await expect(page).toHaveURL(/\/es\/descargar$/);
});

test('Enterprise passes the chosen seats and billing period to the full estimate', async ({ page }) => {
  await open(page, '/es#enterprise');
  const seats = page.locator('#team-size');
  const preview = page.locator('.seat-preview');
  await expect(seats).toHaveValue('25');
  await expect(preview.locator('strong')).toContainText('$3.750');
  await seats.fill('40');
  await expect(preview.locator('strong')).toContainText('$6.000');
  await expect(preview.locator('.seat-saving')).toContainText('$1.200');
  await preview.getByRole('link').click();
  await expect(page.locator('#seats')).toHaveValue('40');
  await expect(page.locator('.calc-result strong')).toHaveText('$6.000');
  await expect(page.locator('[data-period=year]')).toHaveAttribute('aria-pressed','true');
  await page.locator('.calculator input[type=range]').press('ArrowRight');
  await expect(page.locator('#seats')).toHaveValue('41');
  await expect(page.locator('.calc-result strong')).toHaveText('$6.150');
  await open(page, '/es/enterprise?seats=10001&period=month#calculator');
  await expect(page.locator('#seats')).toHaveValue('25');
  await expect(page.locator('.calc-result strong')).toHaveText('$375');
});

test('large Enterprise estimates keep the slider scale when moving in both directions', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page, '/es/enterprise?seats=1200&period=year#calculator');
  const seats = page.locator('#seats');
  const slider = page.locator('.calculator input[type=range]');
  await expect(seats).toHaveValue('1200');
  for (const size of [1200, 2500, 10000]) {
    if (size !== 1200) await seats.fill(String(size));
    const maximum = await slider.getAttribute('max');
    await slider.press('ArrowLeft');
    await expect(seats).toHaveValue(String(size - 1));
    await slider.press('ArrowRight');
    await expect(seats).toHaveValue(String(size));
    await slider.press('Home');
    await expect(seats).toHaveValue('1');
    await slider.press('End');
    await expect(seats).toHaveValue(maximum!);
  }
  await expect(page.locator('.calc-result strong')).toHaveText('$1.500.000');
  expect(await page.locator('.calculator').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await seats.fill('25');
  await expect(slider).toHaveAttribute('max', '250');
  await expect(page.locator('.calc-result strong')).toHaveText('$3.750');
});
