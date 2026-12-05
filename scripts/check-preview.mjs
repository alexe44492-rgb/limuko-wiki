import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const base = new URL(process.env.WIKI_PREVIEW_URL ?? 'http://localhost:4321/limuko-wiki/');
const routes = ['', 'start', 'spawn', 'gear', 'builds', 'mastery', 'research', 'craft', 'economy', 'party', 'clans', 'blacklands', 'dungeons', 'commands', 'faq', 'glossary'];
const shots = { '': 'home', start: 'pervye-shagi', spawn: 'spawn', gear: 'snaryazhenie', blacklands: 'chyornye-zemli', dungeons: 'podzemelya' };
await mkdir('shots', { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 980 }, colorScheme: 'light' });
  const failures = new Set();
  const urls = new Set();
  page.on('pageerror', (error) => failures.add(error.message));

  for (const slug of routes) {
    const url = new URL(slug ? slug + '/' : '', base);
    assert.equal((await page.goto(url.href)).status(), 200, url.href);
    assert.equal(await page.locator('html').getAttribute('lang'), 'ru');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    assert.match(await page.title(), /Lumiko RPG/);
    for (const href of await page.locator('a[href], link[rel=icon]').evaluateAll((els) => els.map((el) => el.href))) {
      if (new URL(href).origin === base.origin) {
        assert.ok(href.startsWith(base.href), href);
        urls.add(href.split('#')[0]);
      }
    }
    const broken = await page.locator('img').evaluateAll(async (images) => {
      await Promise.allSettled(images.map((img) => {
        img.loading = 'eager';
        return img.decode();
      }));
      return images.filter((img) => !img.naturalWidth).map((img) => img.src);
    });
    assert.deepEqual(broken, [], url.href);
    if (slug === 'economy') {
      assert.equal(await page.locator('img[src$="shop-buy.webp"], img[src$="shop-sell.webp"]').count(), 2);
      const beef = page.locator('tr').filter({ hasText: 'Сырая говядина x16' });
      assert.deepEqual(await beef.locator('td:nth-child(2)').allTextContents(), ['Купить', 'Продать']);
      const mage = page.locator('details').filter({ has: page.getByText('Маг-алхимик', { exact: true }) });
      assert.equal(await mage.locator('tr').filter({ hasText: /Базовый .* посох I.*Купить.*1600/ }).count(), 3);
    }
    if (slug === 'craft') {
      assert.equal(await page.locator('img[src$="craft-menu.webp"]').count(), 1);
      assert.equal(await page.locator('.wiki-data-table').count(), 12);
      assert.equal(await page.getByRole('cell', { name: '5200', exact: true, includeHidden: true }).count() > 0, true);
      for (const [name, count] of [['Мастерская брони', 28], ['Кузня брони T4', 8], ['Кузня брони T5', 8]]) {
        const station = page.locator('details').filter({ has: page.getByText(name, { exact: true }) });
        assert.equal(await station.locator('tbody tr').count(), count);
      }
      const starterStaff = page.locator('tr').filter({ hasText: 'Базовый огненный посох I' });
      assert.equal(await starterStaff.locator('td').nth(2).textContent(), '—');
    }
    if (slug === 'research') {
      assert.equal(await page.locator('img[src$="research-board.webp"]').count(), 1);
      assert.match(await page.locator('main').innerText(), /Доска судьбы/);
      const armor = page.locator('details').filter({ has: page.getByText('Броня', { exact: true }) });
      assert.match(await armor.textContent(), /части брони T1 — 4 шт\./);
    }
    if (slug === 'dungeons') {
      assert.equal(await page.locator('article.wiki-gear-card').count(), 4);
      for (const [id, coords] of [['grove', 'X 274,5 · Y 49 · Z -15,5'], ['crucible', 'X 179,5 · Y -60 · Z -12,5']]) {
        const dungeon = page.locator('article#' + id);
        assert.equal(await dungeon.locator('img[src$="dungeon-' + id + '.webp"]').count(), 1);
        assert.ok((await dungeon.innerText()).includes(coords));
        assert.ok((await dungeon.innerText()).includes('/dungeon craft ' + id));
      }
      assert.doesNotMatch(await page.locator('article#knight').innerText(), /X -?\d+ · Y/);
    }
    if (['', 'start', 'spawn', 'faq'].includes(slug)) {
      assert.doesNotMatch(await page.locator('main').innerText(), /\d+\s*(?:[–—-]\s*\d+\s*)?минут|перв(?:ый|ого|ому|ом) час/i);
      assert.doesNotMatch(await page.locator('main').innerText(), /«Начать»|указател/i);
    }
    if (slug === '') {
      assert.equal(await page.locator('#wiki-hero-title').innerText(), 'Вики Lumiko RPG');
      assert.equal(await page.locator('.wiki-hero img').count(), 0);
      assert.equal(await page.getByRole('link', { name: /Первые шаги/ }).getAttribute('href'), new URL('start/', base).pathname);
      assert.equal(await page.locator('.wiki-grid .wiki-jump').count(), 6);
    }
    if (slug === 'spawn') {
      assert.equal(await page.locator('.spawn-gallery img').count(), 2);
      assert.equal(await page.locator('.wiki-data-table tbody tr').count(), 28);
      assert.equal(await page.locator('#jesterNPC').count(), 0);
      const market = page.locator('.sl-markdown-content details').filter({ hasText: 'Торговцы и другие персонажи · 13' });
      await market.locator('summary').click();
      const craft = page.locator('.sl-markdown-content details').filter({ hasText: 'Ремесло · 10' });
      await craft.locator('summary').click();
      assert.equal(await craft.locator('tbody tr').count(), 10);
      assert.equal(await craft.locator('#CraftStationKing td').nth(2).innerText(), '188.5, -22, -163.5');
      await craft.locator('summary').click();
      assert.equal(await market.locator('tbody tr').first().isVisible(), true);
      await market.locator('summary').click();
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    }
    if (slug === 'gear') {
      const gearText = await page.locator('main').textContent();
      assert.match(gearText, /Шлем «Римский воин» · T1/);
      assert.match(gearText, /Нагрудник «Эмиссар» · T5/);
      assert.doesNotMatch(gearText, /Шлем Ледяного|Посох Прилива II II|Латный шлем «Рунный» I/);
      for (const [tier, count] of Object.entries({ T1: 17, T2: 24, T3: 26, T4: 18, T5: 18 })) {
        assert.equal(await page.locator('details').filter({ has: page.locator('summary .tier[data-tier=' + tier + ']') }).locator('tbody tr').count(), count);
      }
      const tier = page.locator('.sl-markdown-content details').filter({ has: page.locator('summary .tier[data-tier=T2]') });
      const summary = tier.locator('summary');
      await summary.click();
      assert.equal(await tier.evaluate((el) => el.open), true);
      await summary.click();
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    }
    if (Object.hasOwn(shots, slug) && (!process.env.WIKI_SCREENSHOT || shots[slug] === process.env.WIKI_SCREENSHOT)) {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: 'shots/' + shots[slug] + '.png', fullPage: true });
    }
  }
  for (const url of urls) assert.ok((await page.request.get(url)).ok(), url);
  await page.goto(base.href);
  await page.locator('site-search button[data-open-modal]').click();
  await page.locator('site-search input').fill('Незерская');
  const result = page.locator('site-search').getByRole('link', { name: /Подземелья/ }).first();
  await result.waitFor({ timeout: 10_000 });
  assert.equal(new URL(await result.getAttribute('href'), base).pathname, new URL('dungeons/', base).pathname);
  assert.deepEqual([...failures], []);
  console.log(`${routes.length} Russian routes; ${urls.size} internal destinations; icons and art decoded; gear tiers and Russian Pagefind search verified.`);
  console.log(Object.values(shots).filter((name) => !process.env.WIKI_SCREENSHOT || name === process.env.WIKI_SCREENSHOT).map((name) => 'shots/' + name + '.png').join('\n'));
} finally {
  await browser.close();
}
