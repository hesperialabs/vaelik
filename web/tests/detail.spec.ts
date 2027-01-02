import { test, expect, type Page } from '@playwright/test';
import { advance, open, openAutoplay } from './autoplay';

async function jumpTo(page: Page, selector: string) {
  await page.locator(selector).evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator(selector)).toBeInViewport();
}

test('Security autoplays the exchange and both fingerprint outcomes without moving the page', async ({ page }) => {
  await openAutoplay(page, '/es/seguridad');
  const stage = page.locator('.detail-stage');
  await expect(stage).toHaveAttribute('data-phase', 'host');
  await expect(page.locator('.detail-heading h1')).toHaveText('Misma IP. Otra huella.');
  await expect(page.locator('.detail-meta')).toContainText('prod-eu-01');
  await advance(page, 3500, 'exchange');
  const exchange = page.locator('.identity-exchange');
  await expect(exchange).toHaveAttribute('aria-hidden', 'false');
  await expect(exchange).toContainText('ML-KEM-768');
  await expect(exchange).toContainText('X25519');
  await advance(page, 6200, 'fingerprints');
  const keys = page.locator('.key-map code');
  const known = await keys.first().innerText();
  await expect(keys.last()).not.toHaveText(known);
  await advance(page, 2400, 'compare');
  await advance(page, 6100, 'decision');
  await expect(page.locator('.detail-caption')).toContainText('Conexión detenida');
  expect(await page.evaluate(() => scrollY)).toBe(0);

  const action = page.locator('.detail-action');
  // Click at the visible button position. Locator.click can scroll the page
  // itself when it retries during the button's hover transition.
  await expect(action).toBeInViewport({ ratio: 1 });
  const point = await action.evaluate(el => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  await page.mouse.click(point.x, point.y);
  await expect(stage).toHaveAttribute('data-phase', 'fingerprints');
  await page.clock.runFor(60);
  await advance(page, 900, 'compare');
  await advance(page, 2600, 'decision');
  await expect(page.locator('.detail-caption')).toContainText('Servidor reconocido');
  await expect(keys.last()).toHaveText(known);
  await expect(page.locator('.detail-caption')).toHaveAttribute('data-warning', 'false');
  await page.mouse.click(point.x, point.y);
  await expect(stage).toHaveAttribute('data-phase', 'fingerprints');
  await page.clock.runFor(60);
  await advance(page, 3500, 'decision');
  await expect(page.locator('.detail-caption')).toHaveAttribute('data-warning', 'true');
  await expect(keys.last()).not.toHaveText(known);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('a scroll to the server examples does not fast-forward or rewind Security', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openAutoplay(page, '/en/security');
  await advance(page, 2600, 'exchange');
  await jumpTo(page, '#exchange');
  const y = await page.evaluate(() => scrollY);
  expect(y).toBeGreaterThan(0);
  await advance(page, 1200, 'exchange');
  await advance(page, 3800, 'fingerprints');
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await expect(page.locator('.server-pick')).toBeInViewport();
  await page.locator('.server-pick button').nth(1).click();
  await expect(page.locator('.exchange-result')).toHaveAttribute('data-hybrid', 'false');
  await advance(page, 13000, 'decision');
  await jumpTo(page, '#identity');
  await advance(page, 2500, 'decision');
  await expect(page.locator('.detail-caption')).toContainText('Connection stopped');
});

test('Enterprise autoplays the shift, rotates the key and preserves the audit log while scrolling', async ({ page }) => {
  await openAutoplay(page, '/es/enterprise');
  const badges = page.locator('.duty-card[data-on=true]');
  const version = page.locator('.production-name');
  const receipt = page.locator('.handover-receipt');
  await expect(badges).toHaveAttribute('data-person', 'leo');
  await expect(version).toContainText('v17');
  await advance(page, 5600, 'add');
  await expect(badges).toHaveCount(2);
  await advance(page, 2800, 'rotate');
  await expect(badges).toHaveAttribute('data-person', 'ines');
  await expect(version).toContainText('v17');
  await advance(page, 1800, 'rotate');
  await expect(version).toContainText('v18');
  await advance(page, 3700, 'server');
  await expect(version).toContainText('prod-eu-04');
  await expect(receipt).toHaveCount(0);
  await advance(page, 4300, 'server');
  await expect(badges.locator('.handover-receipt')).toHaveText('prod-eu-04');
  await expect(page.locator('[data-person=leo]')).not.toContainText('prod-eu-04');
  await expect(page.locator('.detail-meta time')).toHaveText('08:00:10');
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.locator('.detail-action').click();
  await jumpTo(page, '#agent-policies');
  await advance(page, 5000, 'audit');
  await jumpTo(page, '#handover');
  await expect(page.locator('.duty-log li time')).toHaveText(['07:59:56', '08:00:00', '08:00:01', '08:00:04']);
  await expect(page.locator('.duty-log li').last()).toContainText('prod-eu-04');
  await page.keyboard.press('Escape');
  await expect(receipt).toBeVisible();
  await page.locator('.detail-action').click();
  await page.getByRole('button', { name: 'Volver al relevo' }).click();
  await expect(page.locator('.duty-log')).toHaveCount(0);
  await expect(badges).toHaveAttribute('data-person', 'ines');
  await expect(receipt).toBeVisible();
});

test('early inspection replaces the running scene, including on landscape phones', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openAutoplay(page, '/en/enterprise');
  await advance(page, 1500, 'watch');
  const action = page.locator('.detail-action');
  await expect(action).toBeInViewport({ ratio: 1 });
  await action.press('Enter');
  await expect(page.locator('.duty-log li')).toHaveCount(4);
  await advance(page, 8000, 'audit');
  await action.press('Space');
  await expect(page.locator('.detail-stage')).toHaveAttribute('data-delivered', 'true');
  await expect(page.locator('.handover-receipt')).toHaveText('prod-eu-04');
  await expect(page.locator('.detail-meta time')).toHaveText('08:00:10');
  expect(await page.evaluate(() => scrollY)).toBe(0);

  await open(page, '/en/security');
  await page.clock.runFor(60);
  await advance(page, 3300, 'exchange');
  await action.press('Space');
  await page.clock.runFor(60);
  await advance(page, 800, 'compare');
  await action.press('Enter');
  await page.clock.runFor(60);
  await advance(page, 3900, 'decision');
  await expect(page.locator('.detail-caption')).toHaveAttribute('data-warning', 'true');
  await expect(action).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('Agent rules distinguish an organization block, a one-time review, and an exact exception offline', async ({
  page,
}) => {
  await open(page, '/es/enterprise');
  await jumpTo(page, '#agent-policies');
  const demo = page.locator('#agent-policies');
  await expect(demo.locator('.policy-console')).toHaveAttribute('data-visible', 'true');
  const requests: string[] = [];
  page.on('request', (r) => {
    if (['xhr', 'fetch', 'websocket'].includes(r.resourceType())) requests.push(r.url());
  });
  page.on('websocket', (w) => requests.push(w.url()));
  await page.context().setOffline(true);
  const route = demo.locator('.policy-request');
  const status = demo.getByRole('status');
  const policy = (choice: string) => demo.locator('[data-policy="' + choice + '"]');
  const command = (cmd: string) => demo.getByRole('button', { name: cmd, exact: true });
  const outcome = async (value: string) => {
    await expect(route).toHaveAttribute('data-outcome', value);
    await expect(route.locator('.policy-route')).toHaveAttribute(
      'data-complete',
      String(value === 'allowed' || value === 'approved')
    );
  };
  await outcome('blocked');
  await expect(route.getByRole('button')).toHaveCount(0);
  await policy('review').click();
  await outcome('pending');
  await expect(status).toContainText('uptime en prod-eu-04');
  await demo.getByRole('button', { name: 'Rechazar' }).click();
  await outcome('denied');
  await expect(status.locator('code')).toHaveCount(0);
  await demo.getByRole('button', { name: 'Volver a pedir' }).click();
  await outcome('pending');
  await demo.getByRole('button', { name: 'Permitir una vez' }).click();
  await outcome('approved');
  await expect(status.locator('code')).toContainText('up 17 days');
  await command('free -h').click();
  await outcome('pending');
  await command('uptime').click();
  await outcome('pending');
  await policy('scoped').click();
  await outcome('allowed');
  await command('free -h').click();
  await outcome('pending');
  await expect(status).toContainText('no cubre free -h');
  await demo.getByRole('button', { name: 'Permitir una vez' }).click();
  await outcome('approved');
  await expect(status.locator('code')).toContainText('Mem:');
  await policy('off').click();
  await outcome('blocked');
  expect(requests).toEqual([]);
});

test('reduced motion shows both final scenes and keeps the outcomes and policies keyboard accessible', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en');
  await page.locator('.menu-trigger').click();
  await page.locator('#nav-main a[href="/en/security"]').click();
  const stage = page.locator('.detail-stage');
  await expect(stage).toHaveCSS('position', 'relative');
  await expect(page.locator('.detail-player, .detail-controls, .next-section')).toHaveCount(0);
  await expect(stage).toHaveAttribute('data-phase', 'decision');
  await expect(page.locator('.detail-caption')).toContainText('Connection stopped');
  await page.locator('.detail-action').press('Enter');
  await expect(stage).toHaveAttribute('data-phase', 'decision');
  await expect(page.locator('.detail-caption')).toContainText('Server recognized');
  await page.locator('#agent-security .policy-preview-link').press('Enter');
  await expect(page).toHaveURL(/\/en\/enterprise#agent-policies$/);
  await expect(stage).toHaveAttribute('data-delivered', 'true');
  const policy = page.locator('.policy-request');
  await expect(policy).toBeInViewport();
  await page.locator('[data-policy=review]').press('Enter');
  await expect(policy).toHaveAttribute('data-outcome', 'pending');
  await policy.getByRole('button', { name: 'Deny' }).press('Enter');
  await expect(policy.getByRole('button', { name: 'Request again' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await expect(policy).toHaveAttribute('data-outcome', 'approved');
  await page.locator('.detail-action').click();
  await expect(stage).toHaveAttribute('data-phase', 'audit');
  await page.keyboard.press('Escape');
  await expect(stage).toHaveAttribute('data-delivered', 'true');
  await expect(stage).toHaveAttribute('data-phase', 'server');
  await expect(page.locator('.handover-receipt')).toHaveText('prod-eu-04');
});

test('direct policy link and calculator preserve the prefilled team estimate', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await open(page, '/en/enterprise?period=month&seats=12#agent-policies');
  await expect(page.locator('.policy-console')).toBeInViewport({ ratio: 0.98 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.locator('.detail-price a').click();
  await expect(page).toHaveURL(/\?period=month&seats=12#calculator$/);
  await expect(page.locator('#calc-head')).toBeInViewport();
  await expect(page.locator('#seats')).toHaveValue('12');
  await expect(page.locator('.calc-result strong')).toHaveText('$180');
});

for (const [route, end] of [['/en/security', 'decision'], ['/es/enterprise', 'server']]) {
  test('the illustration and action stay in view as the caption changes · ' + route, async ({ page }) => {
    await openAutoplay(page, route);
    async function measure() {
      const positions = [];
      for (const [width, height] of [[320,568], [430,932], [568,320], [844,390], [1024,600], [1366,768]]) {
        await page.setViewportSize({ width, height });
        await page.clock.runFor(48);
        const layout = await page.evaluate(() => {
          const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
          const title = box('.detail-heading');
          const diagram = box('.detail-diagram');
          const caption = box('.detail-caption');
          return {
            above: Math.min(title.top, diagram.top) - box('.site-head').bottom,
            below: innerHeight - Math.max(caption.bottom, diagram.bottom, box('.detail-story').bottom),
            positions: [diagram.top, box('.detail-action').top],
          };
        });
        expect(Math.min(layout.above, layout.below), width + '×' + height).toBeGreaterThanOrEqual(-1);
        positions.push(...layout.positions);
      }
      return positions;
    }

    const start = await measure();
    await advance(page, 19000, end);
    const finished = await measure();
    expect(Math.max(...finished.map((value, i) => Math.abs(value - start[i])))).toBeLessThanOrEqual(1);
  });
}
