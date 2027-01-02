import { test, expect, type Page } from '@playwright/test';

async function openHome(page: Page, path: string) {
  const start = Date.now();
  await page.clock.install({ time: new Date(start) });
  await page.clock.pauseAt(new Date(start + 180000));
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('html.smooth-links')).toHaveCount(1);
  await expect(page.locator('#security + #mcp + #product')).toHaveCount(1);
  await expect(page.locator('.agent-stage')).toHaveCSS('position', 'relative');
  await expect(page.locator('#mcp .story-player, #mcp .next-section, .agent-controls')).toHaveCount(0);
}

async function openAgents(page: Page, language = 'es') {
  await openHome(page, '/' + language + '#mcp');
  await expect(page.locator('.agent-console')).toBeInViewport({ ratio: 0.5 });
  await page.clock.runFor(240);
}

// Let Motion render the frames on either side of a clock jump.
async function advance(page: Page, ms: number) {
  await page.clock.fastForward(ms - 80);
  await page.clock.runFor(80);
}

async function scrollToSection(page: Page, selector: string) {
  await page.locator(selector).evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator(selector)).toBeInViewport();
}

async function approachDemo(page: Page) {
  await page.locator('.agent-console').evaluate(el => {
    const rect = el.getBoundingClientRect();
    window.scrollBy({ top: rect.top - innerHeight + rect.height * 0.25, behavior: 'instant' });
  });
  await expect(page.locator('.mcp-switch')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.agent-console')).not.toBeInViewport({ ratio: 0.5 });
}

test('diagnosis autoplays, groups nine requests, shows a local diff and restarts on reselect', async ({ page }) => {
  await openAgents(page);
  const panel = page.locator('.agent-console');
  const stage = (name: string) => expect(panel).toHaveAttribute('data-phase', name);
  const codes = panel.locator('.http-sample');
  const difference = panel.locator('.code-diff');
  const status = panel.getByRole('status');
  await stage('traffic');
  await expect(codes).toHaveText(['200','200','404','200','200','404','200','200','404']);
  await expect(panel.locator('.mcp-rows')).toHaveCSS('opacity','0');
  await expect(difference).toHaveCSS('opacity','0');
  await expect(status).not.toContainText('prod-eu-03');
  await advance(page, 4900);
  await stage('servers');
  await expect(panel.locator('.mcp-host > span').first()).toHaveCSS('opacity','0');
  await advance(page, 3900);
  await expect(panel.locator('.mcp-host > span')).toHaveText(['v2.8.4','v2.8.4','v2.8.3']);
  await expect(panel.locator('.mcp-host > span').last()).toHaveCSS('opacity','1');
  await expect(panel.locator('.mcp-warning')).toHaveCSS('opacity','1');
  const groups = await panel.evaluate(element => {
    const responses = Array.from(element.querySelectorAll('.http-sample'));
    return Array.from(element.querySelectorAll('.mcp-host'), host => {
      const row = host.getBoundingClientRect();
      return responses.filter(item => {
        const rect = item.getBoundingClientRect();
        return rect.top >= row.top && rect.bottom <= row.bottom && rect.right <= row.right;
      }).map(item => item.textContent);
    });
  });
  expect(groups).toEqual([['200','200','200'],['200','200','200'],['404','404','404']]);
  await advance(page, 1800);
  await stage('diff');
  await expect(difference).toHaveCSS('opacity','1');
  await expect(difference.locator('.story-typing')).toBeEmpty();
  await advance(page, 2100);
  await expect(difference.locator('.story-typing')).toHaveText("api.get('/v2/search', search)");
  await expect(status).not.toContainText('prod-eu-03');
  await advance(page, 3200);
  await stage('diagnosis');
  await expect(difference).toHaveCSS('opacity','0');
  await expect(status).toContainText('prod-eu-03');
  await expect(status).toContainText('v2.8.3');
  await panel.getByRole('button',{ name:'Ver pruebas' }).click();
  await expect(panel.locator('.evidence-row')).toHaveCount(3);
  await expect(panel.locator('.evidence-row').last()).toContainText('prod-eu-03v2.8.33 × 404');
  await expect(panel.locator('.agent-evidence code')).toHaveText('+ GET /v2/search');
  await panel.getByRole('button',{ name:'Ver nodos' }).click();
  await expect(codes).toHaveCount(9);
  await panel.getByRole('button',{ name:'Ver pruebas' }).click();
  await page.locator('.mcp-switch').getByRole('button',{name:'Diagnóstico'}).click();
  await page.clock.runFor(80);
  await stage('traffic');
  await expect(panel.locator('.agent-evidence')).toHaveCount(0);
  await expect(status).not.toContainText('prod-eu-03');
  await expect(panel.locator('.mcp-wave')).toHaveCSS('opacity','1');
  await expect(panel.locator('.mcp-rows')).toHaveCSS('opacity','0');
  await expect(difference.locator('.story-typing')).toBeEmpty();
  await advance(page, 5100);
  await stage('servers');
});

test('selecting the tunnel starts its own sequence and closing it survives scrolling', async ({ page }) => {
  await page.setViewportSize({ width:390, height:844 });
  await openAgents(page, 'en');
  const panel = page.locator('.agent-console');
  const tunnel = page.locator('.mcp-switch').getByRole('button',{name:'Staging tunnel'});
  const requests: string[] = [];
  page.on('request', r => { if (['fetch','xhr','websocket'].includes(r.resourceType()) || r.method() !== 'GET') requests.push(r.url()); });
  await advance(page, 4600);
  await expect(panel).toHaveAttribute('data-phase','servers');
  await tunnel.click();
  await page.clock.runFor(80);
  await expect(tunnel).toHaveAttribute('aria-pressed', 'true');
  await expect(panel).toHaveAttribute('data-phase','forward');
  await expect(panel.locator('.tunnel-browser')).toHaveCSS('opacity','0');
  await advance(page, 4800);
  await expect(panel).toHaveAttribute('data-phase','tunnel');
  await expect(panel.locator('.mcp-wire span')).toHaveCSS('opacity','1');
  await advance(page, 5000);
  await expect(panel).toHaveAttribute('data-phase','browser');
  await expect(panel.locator('.tunnel-browser header')).toContainText('127.0.0.1:4317');
  await expect(panel.locator('.tunnel-page')).toHaveCSS('opacity','0');
  await advance(page, 3100);
  const steps = panel.locator('.pipeline-step span');
  await expect(steps.first()).toHaveCSS('opacity','1');
  await expect(steps.last()).toHaveCSS('opacity','0');
  await advance(page, 3700);
  await expect(panel).toHaveAttribute('data-phase','deployed');
  await expect(steps.last()).toHaveCSS('opacity','1');
  await expect(panel.locator('.mcp-ports')).toContainText('staging-01:3000');
  await panel.getByRole('button',{name:'Close tunnel'}).click();
  await expect(panel).toHaveAttribute('data-phase','closed');
  await scrollToSection(page, '#product');
  await advance(page, 20000);
  await scrollToSection(page, '#mcp');
  await expect(panel).toHaveAttribute('data-phase','closed');
  await expect(panel.locator('.tunnel-browser')).toHaveCount(0);
  await expect(panel.locator('.tunnel-off')).toContainText('ERR_CONNECTION_REFUSED');
  await panel.getByRole('button',{name:'Open tunnel'}).click();
  await expect(panel).toHaveAttribute('data-phase','deployed');
  await page.clock.runFor(80);
  await expect(panel.locator('.tunnel-page')).toHaveCSS('opacity','1');
  await tunnel.click();
  await page.clock.runFor(80);
  await expect(panel).toHaveAttribute('data-phase','forward');
  await expect(panel.locator('.tunnel-browser')).toHaveCSS('opacity','0');
  await advance(page, 4500);
  await expect(panel).toHaveAttribute('data-phase','tunnel');
  await page.locator('.mcp-switch').getByRole('button',{name:'Troubleshooting'}).click();
  await expect(panel).toHaveAttribute('data-phase','traffic');
  await expect(tunnel).toHaveAttribute('aria-pressed', 'false');
  await expect(panel.locator('.http-sample')).toHaveCount(9);
  expect(requests).toEqual([]);
});

test('diagnosis waits for the console, plays once and leaves the page free to scroll', async ({ page }) => {
  await openHome(page, '/es');
  const panel = page.locator('.agent-console');
  await expect(panel).not.toBeInViewport();
  await advance(page, 22000);
  await approachDemo(page);
  await advance(page, 5000);
  await expect(panel).toHaveAttribute('data-phase','traffic');

  // Passing through on the way to another section must not use up autoplay.
  await scrollToSection(page, '#mcp');
  await expect(panel).toBeInViewport({ ratio: 0.5 });
  await page.clock.runFor(80);
  await scrollToSection(page, '#pricing');
  await expect(panel).not.toBeInViewport();
  await advance(page, 5000);
  await expect(panel).toHaveAttribute('data-phase','traffic');

  await scrollToSection(page, '#mcp');
  await expect(panel).toBeInViewport({ ratio: 0.5 });
  await page.clock.runFor(240);
  const y = await page.evaluate(() => scrollY);
  await advance(page, 5100);
  await expect(panel).toHaveAttribute('data-phase','servers');
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await scrollToSection(page, '#product');
  await expect(page.locator('#product .title')).toBeInViewport();
  expect(await panel.evaluate(el => el.getBoundingClientRect().bottom))
    .toBeLessThanOrEqual(await page.locator('.site-head').evaluate(el => el.getBoundingClientRect().bottom));
  await advance(page, 15000);
  await scrollToSection(page, '#mcp');
  await expect(panel).toBeInViewport({ ratio: 0.5 });
  await advance(page, 4600);
  await expect(panel).toHaveAttribute('data-phase','diagnosis');
});

test('an early selection takes precedence over the automatic start', async ({ page }) => {
  await openHome(page, '/es');
  await approachDemo(page);
  await page.locator('.mcp-switch button').last().click();
  const panel = page.locator('.agent-console');
  await page.clock.runFor(80);
  await advance(page, 5000);
  await expect(panel).toHaveAttribute('data-phase','tunnel');
  await scrollToSection(page, '#mcp');
  await expect(panel).toBeInViewport({ ratio: 0.5 });
  await advance(page, 5600);
  await expect(panel).toHaveAttribute('data-phase','browser');
});

test('both choices and the console actions work by keyboard on short screens', async ({ page }) => {
  await page.setViewportSize({width: 844,height:390});
  await openAgents(page);
  const panel = page.locator('.agent-console');
  const choices = page.locator('.mcp-switch button');
  await expect(panel).toHaveAttribute('data-phase','traffic');
  await choices.last().press('Enter');
  await expect(panel).toHaveAttribute('data-phase','forward');
  await expect(choices.last()).toBeFocused();
  await page.clock.runFor(80);
  await advance(page, 7000);
  await panel.getByRole('button',{name:'Cerrar túnel'}).press('Space');
  await expect(panel).toHaveAttribute('data-phase','closed');
  await choices.first().press('Space');
  await expect(panel).toHaveAttribute('data-phase','traffic');
  await expect(choices.first()).toBeFocused();
  await panel.getByRole('button',{name:'Ver pruebas'}).press('Space');
  await expect(panel.getByRole('button',{name:'Ver nodos'})).toBeFocused();
  await advance(page, 8500);
  await expect(panel).toHaveAttribute('data-phase','diagnosis');
  await expect(panel.locator('.agent-evidence')).toBeVisible();
});

test('the choices, question, chart, evidence and deployment fit in the viewport', async ({page}) => {
  test.setTimeout(110_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/es#mcp');
  await page.evaluate(() => document.fonts.ready);
  const panel = page.locator('.agent-console');
  await expect(panel).toHaveAttribute('data-phase','diagnosis');
  const choices = page.locator('.mcp-switch button');
  const settleLayout = () => page.evaluate(() =>
    new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  );
  for (const [width, height] of [[320,568],[320,720],[360,740],[375,667],[375,812],[390,844],[430,932],[510,720],
    [568,320],[667,375],[728,820],[740,340],[759,740],[760,650],[768,720],[820,680],[844,390],[930,740],[998,775],
    [1024,700],[1100,556],[1280,665],[1280,800],[1536,880],[1920,1080]]) {
    await page.setViewportSize({width,height});
    await settleLayout();
    await scrollToSection(page, '#mcp');
    for (const view of ['diagnosis', 'evidence', 'deployed']) {
      if (view === 'evidence') await panel.getByRole('button',{name:'Ver pruebas'}).click();
      else await choices.nth(view === 'diagnosis' ? 0 : 1).click();
      await expect(panel).toHaveAttribute('data-phase',view === 'deployed' ? 'deployed' : 'diagnosis');
      await settleLayout();
      const gaps = await page.evaluate(() => {
        const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const frame = box('.agent-console');
        const choices = box('.mcp-switch');
        const title = box('.agents-copy');
        const question = box('.agent-question');
        const arena = box('.mcp-arena');
        const answer = box('.agent-answer');
        const fig = box('.agent-evidence, .mcp-plot, .tunnel-browser');
        return {
          top: Math.min(title.top, frame.top) - box('.site-head').bottom,
          gap: Math.max(frame.left - choices.right, frame.top - choices.bottom),
          bottom: innerHeight - Math.max(choices.bottom, frame.bottom),
          buttons: answer.bottom - box('.mcp-inspect').bottom,
          question: question.bottom - box('.agent-question span').bottom,
          choicesWidth: innerWidth - choices.right,
          answerWidth: answer.right - box('.mcp-inspect').right,
          figure: arena.bottom - fig.bottom,
          figureWidth: arena.right - fig.right,
        };
      });
      for (const [key, val] of Object.entries(gaps)) {
        expect.soft(val, [width,height,view,key].join(' ')).toBeGreaterThanOrEqual(-1);
      }
    }
  }
});
