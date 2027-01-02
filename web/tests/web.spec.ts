import { test, expect, type Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { pages, url, type Route } from '../lib/site';
import { duration } from '../components/story/timeline';

const routes = Object.keys(pages) as Route[];

async function visit(page: Page, path: string) {
  const result = await page.goto(path);
  expect(result?.status()).toBe(200);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('h1')).toBeVisible();
}

async function scrollToFrame(page: Page, seconds: number) {
  await page.locator('.story').evaluate((story, progress) => {
    window.scrollTo({ top: (story.clientHeight - innerHeight) * progress, behavior: 'instant' });
  }, seconds / duration);
}

for (const lang of ['es','en'] as const) {
  test('routes, local links and accessibility · ' + lang, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    const localPaths = routes.map(route => url(lang, route));
    for (const path of localPaths) {
      await visit(page, path);
      expect(await page.locator('html').getAttribute('lang')).toBe(lang);
      if (path === url(lang)) {
        const headline = page.locator('.hero-intro > :first-child');
        await expect(headline).toHaveRole('heading');
        await expect(headline).toHaveAccessibleName(lang === 'es'
          ? 'SSH para la era de los agentes. Tú sigues al mando.'
          : 'SSH for the age of AI agents. You’re still in command.');
        const intro = page.locator('.hero-intro p');
        await expect(intro).toContainText(lang === 'es' ? 'SSH poscuántico' : 'post-quantum SSH');
        await expect(intro).toContainText(lang === 'es' ? 'sincroniza tus servidores y claves' : 'syncs your hosts and keys');
        await expect(intro).toContainText(lang === 'es' ? 'Con MCP, tú decides' : 'With MCP, you decide');
      }
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://vaelik.com' + path);
      const broken = await page.evaluate(paths => Array.from(document.links, a => a.href).filter(href => {
        const link = new URL(href);
        if (link.origin !== location.origin || link.pathname.startsWith('/' + (document.documentElement.lang === 'es' ? 'en' : 'es'))) return false;
        return !paths.includes(link.pathname);
      }), localPaths);
      expect(broken).toEqual([]);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
      expect.soft(results.violations.map(v => [v.id, ...v.nodes.map(n => n.target.join(' '))]), path).toEqual([]);
    }
    expect(errors).toEqual([]);
  });

  test('responsive layout · ' + lang, async ({ page }) => {
    for (const route of routes) {
      await visit(page, url(lang, route));
      for (const [width, height] of [[320,568],[360,740],[390,844],[430,932],[540,720],[620,780],[680,740],
        [768,1024],[820,880],[900,650],[912,700],[1024,768],[1180,720],[1280,800],[1440,900],[1920,1080],[2560,1440]]) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
        const layout = await page.evaluate(() => {
          const box = (selector: string) => document.querySelector(selector)?.getBoundingClientRect();
          const intro = box('.hero-actions');
          const desktop = box('.desktop-layer');
          const clipped = [...document.querySelectorAll('h1,h2,h3,button,a,.demo-window,.panel')].filter(node =>
            node.clientWidth && node.scrollWidth > node.clientWidth + 2 && !node.closest('[inert]') && !node.closest('[aria-hidden="true"]') &&
            !node.matches('.wolf,.skip')).map(node => node.textContent?.slice(0, 60));
          return {
            overflow: document.documentElement.scrollWidth - innerWidth,
            gap: intro && desktop ? Math.round(desktop.top - intro.bottom) : 100,
            clipped,
          };
        });
        const label = [lang,route,width,height].join(' ');
        expect.soft(layout.overflow, label).toBe(0);
        expect.soft(layout.gap, label).toBeGreaterThan(15);
        expect.soft(layout.clipped, label).toEqual([]);
      }
    }
  });
}

test('scroll forwards and backwards, play, pause and skip', async ({ page }) => {
  await visit(page, '/');
  await expect(page).toHaveURL(/\/es$/);
  const frame = page.locator('.story-frame');
  for (const [where, scene] of [[4.8,1],[9,2],[12.6,3],[17.4,4],[22.4,5],[25.8,6],[31.8,7],[16,4],[9,2],[0,0]]) {
    await scrollToFrame(page, where);
    await expect(frame).toHaveAttribute('data-frame', String(scene));
  }
  await page.locator('.hero-actions button').click();
  await expect(frame).toHaveAttribute('data-frame','1');
  await page.getByRole('button',{name:'Pausar demo', exact:true}).click();
  await expect(page.getByRole('button',{name:'Reproducir demo', exact:true})).toBeVisible();
  await page.locator('.hero-player .chapter').nth(5).click();
  await expect(frame).toHaveAttribute('data-frame','6');
  await expect(page.locator('.mobile-session')).toContainText('prod-eu-01');
  await page.locator('.home-scene').click();
  await expect(frame).toHaveAttribute('data-frame','0');
  await page.locator('.hero-actions button').click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button',{name:'Reproducir demo', exact:true})).toBeVisible();
});

test('reduced motion and compact navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({width:390,height:844});
  await visit(page, '/en');
  await page.locator('.hero-actions button').click();
  await expect(page.locator('.story-frame')).toHaveAttribute('data-frame','1');
  await page.getByRole('button',{ name:'Next step', exact:true }).click();
  await expect(page.locator('.story-frame')).toHaveAttribute('data-frame','2');
  await page.locator('.hero-player .chapter').nth(2).click();
  await expect(page.locator('.transfer')).toHaveCSS('opacity','1');
  await expect(page.locator('.cipher-packet')).toHaveCSS('opacity','1');
  await expect(page.locator('.phone-host.here')).toHaveCSS('opacity','0');
  const next = page.getByRole('button',{name:'Next step', exact:true});
  await next.click();
  await expect(page.locator('.bio-screen')).toHaveCSS('opacity','1');
  await next.click();
  await expect(page.locator('.pq-card')).toHaveCSS('opacity','1');
  await expect(page.locator('.phone-host.here')).toHaveCSS('opacity','1');
  await next.click();
  await expect(page.locator('.mobile-status')).toContainText('SSH connected');
  await next.click();
  await expect(page.locator('.story-frame')).toHaveAttribute('data-approval','permission');
  await page.locator('.phone-approval').getByRole('button',{ name:'Allow once' }).click();
  await expect(page.locator('.approval-response')).toContainText('61 GB');
  await page.getByRole('button',{name:'Replay demo', exact:true}).click();
  await expect(page.locator('.story-frame')).toHaveAttribute('data-frame','1');
  await expect(page.locator('.name-input .story-typing')).toHaveText('prod-eu-01');
  await page.locator('.menu-trigger').click();
  await page.locator('[aria-controls="nav-product"]').click();
  await page.locator('#nav-product a').nth(2).click();
  await expect(page.locator('.replay')).toBeInViewport();
  await page.locator('.language button').click();
  await page.locator('.language a[lang="es"]').click();
  await expect(page).toHaveURL(/\/es#logs$/);
  await expect(page.locator('.replay')).toBeInViewport();
});

test('interactive workspaces, example hosts only', async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'reduce' });
  await visit(page, '/es#logs');
  await page.locator('.finder').click();
  await expect(page.locator('.demo-term mark')).toHaveText('HTTP/1.1 502 Bad Gateway');
  await page.locator('.replay-play').click();
  await expect(page.locator('.replay-play')).toHaveAttribute('aria-label','Pausar');
  await page.locator('.replay-controls input').press('End');
  await expect(page.locator('.demo-hint')).toContainText('api-old');
  await page.locator('.workspace-nav a[href="#terminal"]').click();
  await page.locator('.demo-hosts button').nth(1).click();
  await expect(page.locator('.demo-term')).toContainText('db-primary');
  await page.locator('.workspace-nav a[href="#sftp"]').click();
  await page.locator('.demo-files button').first().click();
  await expect(page.locator('.sample-file')).toContainText('app.conf');
  await page.locator('.demo-hint button').click();
  await expect(page.locator('.sample-file')).toHaveCount(0);
  await page.locator('.workspace-nav a[href="#tunnels"]').click();
  await page.locator('.demo-tunnels button').nth(1).click();
  await expect(page.locator('.demo-hint')).toContainText('2 / 3');
  await page.locator('.workspace-nav a[href="#snippets"]').click();
  await page.locator('.demo-snippet input').last().check();
  await page.locator('.run-demo').click();
  await expect(page.locator('.demo-snippet')).toContainText('24%');
});

test('prices, trial, custom quote and local estimate', async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'reduce' });
  await visit(page,'/es#pricing');
  const amounts = page.locator('.plan-price strong');
  await expect(amounts).toHaveText(['$0','$5','$10','$15']);
  await page.locator('[data-period="year"]').click();
  await expect(amounts).toHaveText(['$0','$50','$100','$150']);
  await page.locator('[data-plan="Sync"] button').click();
  await expect(page.locator('dialog')).toContainText('$50 USD al año');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).not.toBeVisible();
  await page.locator('[data-plan="Enterprise"] a').click();
  await expect(page.locator('.calc-result strong')).toHaveText('$3.750');
  await page.locator('[data-period="month"]').click();
  await page.locator('#seats').fill('10');
  await expect(page.locator('.calc-result strong')).toHaveText('$150');
  await page.locator('.quote-switch input').check();
  await page.locator('#quote').fill('2400');
  await expect(page.locator('.calc-result strong')).toHaveText('$100');
  await page.locator('[data-period="year"]').click();
  await expect(page.locator('.calc-result strong')).toHaveText('$1.000');
  const downloaded = page.waitForEvent('download');
  await page.locator('[download]').click();
  const file = await downloaded;
  expect(file.suggestedFilename()).toBe('Vaelik-Enterprise.txt');
  const stream = await file.createReadStream();
  let body = '';
  for await (const chunk of stream) body += chunk;
  expect(body).toContain('$1.000 USD al año');
  await page.locator('#seats').fill('0');
  await expect(page.locator('.calculator [role="alert"]')).toBeVisible();
  await expect(page.locator('[download]')).toHaveCount(0);
});

test('server negotiation, migration and packages', async ({page}) => {
  await visit(page, '/es/seguridad');
  await page.locator('.server-pick button').nth(1).click();
  await expect(page.locator('.exchange-result code')).toHaveText('curve25519-sha256');
  await page.locator('.server-pick button').last().click();
  await expect(page.locator('.exchange-result code')).toHaveText('mlkem768x25519-sha256');
  await visit(page, '/en/from-termius');
  await page.locator('.import-list input').last().check();
  await expect(page.locator('.import-notes')).toContainText('Re-enable Mosh');
  await page.locator('.import-panel > button').click();
  await expect(page.locator('.import-list label')).toHaveCount(2);
  await page.locator('.import-actions a').click();
  await expect(page).toHaveURL(/\/en\/download$/);
  for (const [key, extension] of [['mac','macos.dmg'],['win','windows-x64.zip'],['linux','linux-x86_64.tar.gz']]) {
    await page.locator('.install-platforms a[href="#' + key + '"]').click();
    await expect(page.locator('a[data-release]')).toHaveAttribute('href', new RegExp(extension + '$'));
    await expect(page.locator('.digest code')).toHaveText(/^[a-f0-9]{64}$/);
  }
  await page.locator('.arch-switch button').last().click();
  await expect(page.locator('a[data-release]')).toHaveAttribute('href', /aarch64\.tar\.gz$/);
  for (const key of ['android','ios']) {
    await page.locator('.install-platforms a[href="#' + key + '"]').click();
    await expect(page.locator('.install-card li')).toHaveCount(3);
    await expect(page.locator('a[data-release]')).toHaveCount(0);
  }
});

test('automatic tour ends with the mobile approval and releases normal page scrolling', async ({ page }) => {
  test.setTimeout(75_000);
  await page.setViewportSize({ width: 1280, height: 760 });
  await visit(page, '/es');
  await page.locator('.hero-actions button').click();
  const story = page.locator('.story-frame');
  for (const frame of [1,2,3,4,5,6,7]) {
    await expect(story).toHaveAttribute('data-frame', String(frame));
  }
  for (const phase of ['request', 'permission', 'approved', 'running', 'result']) {
    await expect(story).toHaveAttribute('data-approval', phase);
  }
  const replay = page.getByRole('button',{ name:'Repetir demo', exact:true });
  await expect(replay).toBeVisible();
  await expect(page.locator('.mobile-term .story-typing').last()).toHaveText('free -h');
  await expect(story.locator('.relay-status')).toContainText('61 GB');
  await expect(story.locator('.scene-caption h2')).toHaveText('Tú sigues al mando.');
  await replay.click();
  await expect(story).toHaveAttribute('data-frame','0');
  await expect(story).toHaveAttribute('data-approval','idle');
  await expect(story).toHaveAttribute('data-frame','1');
  await expect(page.locator('.phone-host.here')).toHaveCSS('opacity','0');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button',{name:'Reproducir demo', exact:true})).toBeFocused();
  await page.locator('.scene-controls .next-section').click();
  await expect(page.locator('#security .title')).toBeInViewport();
  await expect(page).toHaveURL(/#security$/);
});

test('mobile chapters fit between the header and controls', async ({ page }) => {
  test.setTimeout(105_000);
  await visit(page, '/es');
  for (const [width, height] of [[320,520], [320,568], [380,600], [570,540], [635,521], [744,590], [820,520], [1280,600],
    [320,630], [320,640], [345,670], [375,812], [390,844], [430,910], [480,735],
    [570,665], [620,710], [625,633], [650,650], [760,720], [763,645], [768,1000], [820,680], [980,640], [1024,775],
    [1260,690], [1366,768], [1600,900], [1920,1080]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    for (const [seconds, frame] of [[5.88,1],[9.1,2],[12.88,3],[16.24,4],[22.96,5],[26.6,6],[32,7]]) {
      await scrollToFrame(page, seconds);
      await expect(page.locator('.story-frame')).toHaveAttribute('data-frame', String(frame));
      const gaps = await page.evaluate(() => {
        const r = (s:string) => document.querySelector(s)!.getBoundingClientRect();
        return {
          captionToHeader: r('.scene-caption > div').top - r('.site-head').bottom,
          controlsToPhone: r('.story-player').top - r('.phone-layer').bottom,
          captionToDesktop: r('.desktop-layer').top - r('.scene-caption > div').bottom,
          captionToPhone: r('.phone-layer').top - r('.scene-caption > div').bottom,
          controlsToDesktop: r('.story-player').top - r('.desktop-layer').bottom,
          controlsToEdge: innerHeight - r('.story-player').bottom,
          playerLeft: r('.hero-player').left,
          playerRight: innerWidth - r('.hero-player').right,
          ...(document.querySelector('.story-frame')?.getAttribute('data-approval') === 'permission' && {
            permissionTop: r('.phone-approval').top - r('.scene-caption > div').bottom,
            permissionBottom: r('.hero-player').top - r('.phone-approval').bottom,
            permissionLeft: r('.phone-approval').left - r('.relay-window').right,
            permissionRight: innerWidth - r('.phone-approval').right,
          }),
        };
      });
      for (const [name, value] of Object.entries(gaps)) {
        expect.soft(value,width + '×' + height + ' step ' + frame + ' ' + name).toBeGreaterThanOrEqual(0);
      }
    }
  }
});

test('the hero asks for the same host and reveals the result only after mobile approval', async ({ page }) => {
  await visit(page, '/es');
  const story = page.locator('.story-frame');
  const desktop = story.locator('.relay-window');
  const phone = story.locator('.phone-approval');
  const at = (seconds: number) => scrollToFrame(page, seconds);
  const stage = (phase: string) => expect(story).toHaveAttribute('data-approval', phase);
  await at(27.9);
  await stage('idle');
  await expect(phone).toHaveCount(0);
  await expect(story.locator('.connection-receipt')).toHaveCSS('opacity', '1');
  await at(29.92);
  await stage('request');
  await expect(phone).toHaveAttribute('inert', '');
  await expect(story.locator('.connection-receipt')).toHaveCSS('opacity', '0');
  await expect(desktop.locator('.relay-title')).toContainText('Codex');
  await expect(desktop.locator('.relay-terminal code')).toHaveText('$ df -h /');
  await expect(desktop.locator('pre')).toHaveCount(0);
  await at(32);
  await stage('permission');
  await expect(phone.getByRole('button', { name:'Permitir una vez' })).toBeVisible();
  await expect(phone.locator('.approval-call code')).toHaveText('$ df -h /');
  const host = await story.locator('.mobile-session-title').innerText();
  expect(host).toContain('prod-eu-01');
  await expect(phone.locator('.approval-call')).toContainText('ops@' + host);
  await expect(desktop.locator('.relay-terminal')).toContainText('ops@' + host);
  await at(34.1);
  await stage('permission');
  await expect(phone.locator('.approval-touch')).toHaveCSS('opacity', /0\.9/);
  await expect(desktop.locator('pre')).toHaveCount(0);
  await at(35);
  await stage('approved');
  await expect(phone).toContainText('Autorizado una vez');
  await expect(desktop.locator('pre')).toHaveCount(0);
  await at(36.4);
  await stage('running');
  await expect(desktop.locator('.relay-status')).toContainText('Ejecutando por SSH');
  await expect(desktop.locator('pre')).toHaveCount(0);
  await at(38.5);
  await stage('result');
  await expect(desktop.locator('pre')).toContainText('61G');
  await expect(desktop.locator('.relay-status')).toContainText('exit 0');
  await expect(phone.getByRole('status')).toContainText('61 GB');
  await at(32);
  await stage('permission');
  await expect(desktop.locator('pre')).toHaveCount(0);
  await expect(phone.getByRole('status')).toHaveCount(0);
  await at(26);
  await stage('idle');
  await expect(desktop).toHaveCount(0);
  await expect(phone).toHaveCount(0);
});

test('mobile denial survives scroll and an explicit retry can be approved without network access', async ({ page }) => {
  await page.setViewportSize({ width:390, height:844 });
  await visit(page, '/en');
  const story = page.locator('.story-frame');
  const phone = story.locator('.phone-approval');
  const button = (name:string) => phone.getByRole('button', {name, exact:true});
  await scrollToFrame(page, 29.5);
  await expect(story.locator('.approval-notification')).toHaveCSS('opacity','1');
  const requests: string[] = [];
  page.on('request', r => { if (['fetch','xhr','websocket'].includes(r.resourceType()) || r.method() !== 'GET') requests.push(r.url()); });
  await story.locator('.hero-player').getByRole('button', { name:'Agent', exact:true }).click();
  await expect(story).toHaveAttribute('data-approval','permission');
  await button('Deny').click();
  await expect(story).toHaveAttribute('data-approval','denied');
  await expect(button('Try again')).toBeFocused();
  await scrollToFrame(page, 38.8);
  await expect(phone.getByRole('status')).toContainText('Not executed');
  await expect(story.locator('.relay-window pre')).toHaveCount(0);
  await button('Try again').press('Enter');
  await expect(button('Allow once')).toBeFocused();
  await button('Allow once').press('Enter');
  for (const phase of ['approved','running','result']) await expect(story).toHaveAttribute('data-approval',phase);
  await expect(phone.getByRole('status')).toContainText('61 GB');
  await expect(story.getByRole('button',{name:'Replay demo',exact:true})).toBeVisible();
  await expect(page.locator('.agent-console')).toHaveAttribute('data-phase', 'traffic');
  expect(requests).toEqual([]);
});

test('a fragment navigation during mobile approval hands control back to the browser', async ({ page }) => {
  await visit(page, '/es');
  await scrollToFrame(page, 32);
  const story = page.locator('.story-frame');
  await story.locator('.approval-allow').click();
  await expect(story).toHaveAttribute('data-approval','approved');
  await page.evaluate(() => { location.hash = '#mcp'; });
  await expect(page.locator('#agent-title')).toBeInViewport();
  await expect(story.locator('.hero-player .media-control').first()).toHaveAccessibleName('Repetir demo');
});

test('landscape phones keep the decision and player in view together', async ({ page }) => {
  for (const [width, height] of [[568,320],[667,375],[844,390]]) {
    await page.setViewportSize({ width, height });
    await visit(page, '/es');
    const story = page.locator('.story-frame');
    await story.locator('.hero-actions button').click();
    await expect(story).toHaveAttribute('data-frame','1');
    const agent = story.getByRole('button', { name:'Agente', exact:true });
    await expect(agent).toBeInViewport({ ratio: 1 });
    await agent.click();
    const phone = story.locator('.phone-approval');
    await expect(story).toHaveAttribute('data-approval','permission');
    await expect(phone).toBeInViewport({ ratio: 1 });
    await expect(story.locator('.hero-player')).toBeInViewport({ ratio: 1 });
    await phone.getByRole('button', {name:'Permitir una vez'}).click();
    await expect(phone.getByRole('status')).toContainText('61 GB');
    expect(await page.evaluate(() => scrollY)).toBe(0);
  }
});

test('download location, language and mobile guide survive a navigation', async ({ page }) => {
  await visit(page, '/es/descargar#android');
  await expect(page.locator('.install-card h2')).toHaveText('Vaelik para Android');
  await page.locator('.language button').click();
  await page.locator('.language a[lang="en"]').click();
  await expect(page).toHaveURL(/\/en\/download#android$/);
  await expect(page.locator('.install-card h2')).toHaveText('Vaelik for Android');
  await page.locator('a[href="#mac"]').click();
  await page.locator('.package-info summary').click();
  await expect(page.locator('.digest code')).toBeVisible();
  await page.goBack();
  await expect(page.locator('.install-card h2')).toHaveText('Vaelik for Android');
});

test('the host is created, encrypted, received and opened in order, even in reverse', async ({ page }) => {
  await visit(page, '/es');
  const at = (seconds: number) => scrollToFrame(page, seconds);
  const name = page.locator('.name-input .story-typing');
  const address = page.locator('.address-input .story-typing');
  const row = page.locator('.phone-host.here');
  const token = page.locator('.cipher-packet');
  const command = page.locator('.mobile-term .story-typing').first();
  await expect(row).toHaveCSS('opacity','0');
  await expect(page.locator('.saved-host')).toHaveCSS('opacity','0');
  await expect(page.locator('.term-command').first()).toContainText('ops@staging-01');
  await at(4.2);
  await expect(name).toHaveText('prod-');
  await expect(address).toBeEmpty();
  await at(6.22);
  await expect(name).toHaveText('prod-eu-01');
  await expect(address).toHaveText('10.0.1.12');
  await expect(page.locator('.identity-value')).toHaveCSS('opacity','1');
  await expect(row).toHaveCSS('opacity','0');
  await at(8.2);
  await expect(page.locator('.seal-scan')).toHaveCSS('opacity','1');
  const scanPosition = await page.locator('.sealed-host').evaluate(el => {
    const clipped = getComputedStyle(el).clipPath.match(/([\d.]+)%\)$/);
    return Number(clipped?.[1]);
  });
  // Browser engines round the scroll offset to device pixels differently.
  expect(scanPosition).toBeCloseTo(49, 0);
  await at(10.04);
  await expect(page.locator('.saved-host')).toHaveCSS('opacity','1');
  await expect(row).toHaveCSS('opacity','0');
  await at(12.56);
  await expect(token).toHaveCSS('opacity','1');
  const firstPosition = (await token.boundingBox())!;
  const bounds = (await page.locator('.transfer').boundingBox())!;
  expect(firstPosition.x).toBeGreaterThan(bounds.x + bounds.width * .28);
  expect(firstPosition.x).toBeLessThan(bounds.x + bounds.width * .6);
  await expect(row).toHaveCSS('opacity','0');
  await at(16.25);
  await expect(page.locator('.bio-screen')).toHaveCSS('opacity','1');
  await expect(page.locator('.bio-screen strong')).toHaveText('Desbloquear bóveda');
  await expect(page.locator('.bio-print i')).toHaveCSS('opacity','1');
  const phone = (await page.locator('.phone-layer').boundingBox())!;
  expect(Math.abs(phone.x + phone.width / 2 - page.viewportSize()!.width / 2)).toBeLessThan(2);
  await expect(row).toHaveCSS('opacity','0');
  await at(17.75);
  await expect(page.locator('.bio-screen strong')).toHaveText('Bóveda abierta');
  await expect(page.locator('.bio-print')).toHaveCSS('opacity','0');
  await expect(row).toHaveCSS('opacity','0');
  await at(19);
  await expect(page.locator('.bio-screen')).toHaveCSS('opacity','0');
  await expect(row).toHaveCSS('opacity','1');
  await expect(row).toContainText('prod-eu-01');
  await expect(row).toContainText('ops@10.0.1.12');
  await expect(token).toHaveCSS('opacity','0');
  await at(19.94);
  await expect(row.locator('.press-wave')).toHaveCSS('opacity',/^0\.9/);
  await at(21.8);
  const exchange = page.locator('.pq-card');
  await expect(exchange).toHaveCSS('opacity','1');
  await expect(exchange.locator('.pq-source')).toHaveText(['X25519', 'ML-KEM-768']);
  await expect(exchange.locator('.pq-proof span')).toHaveCSS('opacity','0');
  await expect(page.locator('.mobile-status')).toContainText('Conectando');
  await expect(command).toBeEmpty();
  await at(23.65);
  await expect(exchange.locator('.pq-proof span')).toHaveCSS('opacity','1');
  await expect(page.locator('.mobile-verifying small')).toHaveCSS('opacity','1');
  await expect(command).toBeEmpty();
  await at(25.16);
  await expect(exchange).toHaveCSS('opacity','0');
  await expect(command).toHaveText('up');
  await at(27.94);
  await expect(command).toHaveText('uptime');
  await expect(page.locator('.mobile-session')).toContainText('SSH conectado');
  await expect(page.locator('.mobile-term .story-typing').last()).toHaveText('free -h');
  await at(12.56);
  await expect(token).toHaveCSS('opacity','1');
  expect((await token.boundingBox())?.x).toBeCloseTo(firstPosition.x,0);
  await expect(row).toHaveCSS('opacity','0');
  await expect(command).toBeEmpty();
  await at(4.2);
  await expect(name).toHaveText('prod-');
  await expect(page.locator('.saved-host')).toHaveCSS('opacity','0');
});

for (const language of ['es', 'en'] as const) {
  test('the two MCP stories work by keyboard with reduced motion and link to the security policy · ' + language, async ({ page }) => {
    const es = language === 'es';
    const requests: string[] = [];
    await page.emulateMedia({ reducedMotion: 'reduce' });
    if (es) await page.setViewportSize({ width: 360, height: 770 });
    await visit(page, '/' + language);
    if (es) await page.locator('.menu-trigger').click();
    await page.locator('.nav-center a[href$="#mcp"]').click();
    const panel = page.locator('.agent-console');
    await expect(panel).toBeInViewport();
    await expect(page.locator('#agent-title')).toHaveText(es ? 'Pregúntale a producción.' : 'Ask production.');
    await expect(panel).toHaveAttribute('data-phase','diagnosis');
    await expect(page.locator('#mcp .story-player, #mcp .next-section')).toHaveCount(0);
    await expect(panel.locator('.agent-bar')).toContainText('Codex');
    page.on('request', r => { if (['fetch','xhr','websocket'].includes(r.resourceType()) || r.method() !== 'GET') requests.push(r.url()); });
    await expect(panel.getByRole('status')).toContainText('prod-eu-03');
    await panel.getByRole('button', { name: es ? 'Ver pruebas' : 'Show evidence' }).press('Enter');
    await expect(panel.locator('.agent-evidence')).toContainText('run_command');
    await page.locator('.mcp-switch button').last().press('Enter');
    await expect(panel).toHaveAttribute('data-phase','deployed');
    await expect(panel.locator('.agent-bar')).toContainText('Claude Code');
    await expect(panel.locator('.agent-evidence')).toHaveCount(0);
    await expect(panel.locator('.pipeline-step span').last()).toHaveCSS('opacity','1');
    await panel.getByRole('button', { name: es ? 'Cerrar túnel' : 'Close tunnel' }).press('Enter');
    await expect(panel).toHaveAttribute('data-phase','closed');
    await page.locator('.mcp-switch button').first().press('Space');
    await expect(panel).toHaveAttribute('data-phase','diagnosis');
    expect(requests).toEqual([]);
    await page.locator('.agents-copy .link').click();
    const security = url(language, 'security') + '#agent-security';
    await expect(page).toHaveURL(security);
    await expect(page.locator('#agent-security h2')).toBeInViewport();
    await page.locator('#agent-security .link').click();
    await expect(page).toHaveURL('/' + language + '#mcp');
    await expect(page.locator('.agent-console')).toHaveAttribute('data-phase','diagnosis');
  });
}
