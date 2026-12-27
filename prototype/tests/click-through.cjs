// Clicks through the structured-data prototype in a real browser and reports every page or script error.
// Groups run side by side, each in its own browser context, so the whole run takes well under a minute.
// Usage: node click-through.cjs [prototype.html] [screenshot-dir]     (npm install in ../build first; needs Google Chrome)
const path = require('path'), fs = require('fs');
const { chromium } = require('../build/node_modules/playwright-core');
const FILE = path.resolve(process.argv[2] || path.join(__dirname, '../IMIN-prototype.html'));
const SHOTS = process.argv[3] && path.resolve(process.argv[3]);
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const AT_ONCE = 4;
// One group = one independent run with its own page and storage; returns what passed and failed
async function group(browser, body) {
  const fails = []; let at = 'load', passed = 0;
  let p;
  const fresh = async (variant) => {
    if (p) await p.context().close();
    p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    p.setDefaultTimeout(5000);
    // The app's first-visit tip can cover page header buttons for about 10 seconds; dismiss it like a person would
    await p.addLocatorHandler(p.locator('.po-nudge'), async () => { await p.locator('.po-nudge').getByRole('button', { name: 'Dismiss' }).click(); });
    p.on('pageerror', (e) => fails.push(at + ' · script error: ' + e.message));
    p.on('console', (m) => m.type() === 'error' && fails.push(at + ' · console: ' + m.text().slice(0, 200)));
    await p.goto('file://' + FILE); await p.waitForTimeout(900);
    await p.keyboard.press('Escape');
    if (variant) { await p.evaluate((v) => { setSdVariant(v); __setPage('dashboard'); }, variant); await p.waitForTimeout(250); }
  };
  const shot = async (n) => { await p.waitForTimeout(350); if (SHOTS) await p.screenshot({ path: path.join(SHOTS, n + '.png') }); };
  const step = async (name, fn) => { at = name; const n = fails.length; try { await fn(); await p.waitForTimeout(120); } catch (e) { fails.push(name + ' · ' + e.message.split('\n')[0]); } if (fails.length === n) passed++; };
  const btn = (name) => p.getByRole('button', { name });
  const tab = (name) => p.getByRole('tab', { name });
  const has = async (text) => { await p.getByText(text).first().waitFor({ state: 'visible' }); };
  const go = (page) => p.evaluate((x) => __setPage(x), page);
  const notBlank = async () => { const n = await p.evaluate(() => (document.querySelector('.main-col') || document.body).innerText.trim().length); if (n < 40) throw new Error('page is blank (' + n + ' characters)'); };

  await body({ fresh, shot, step, btn, tab, has, go, notBlank, page: () => p });
  await p.context().close();
  return { passed, fails };
}

const groups = [];
// 1. Every variant: home, search, and the pages it offers
for (const v of ['explore', 'domain', 'investigation', 'unified', 'specialist', 'requirements', 'monitoring', 'analyze']) groups.push(async ({ fresh, shot, step, btn, tab, has, go, notBlank, page }) => {
  await fresh(v); const p = page();
  await step(v + ': home', async () => { await notBlank(); await shot('v-' + v + '-home'); });
  for (const page of ['explore', 'tasks', 'workspaces', 'metrics', 'myprofile', 'preferences'])
    await step(v + ': ' + page, async () => { await go(page); await p.waitForTimeout(150); await notBlank(); });
  await step(v + ': search results', async () => { await p.evaluate(() => __runSearch('Delacroix')); await p.waitForTimeout(500); await notBlank(); await shot('v-' + v + '-search'); });
  await step(v + ': each result tab', async () => { const t = p.getByRole('tablist').first().getByRole('tab'); const n = await t.count(); for (let i = 0; i < Math.min(n, 9); i++) { await t.nth(i).click(); await p.waitForTimeout(120); await notBlank(); } });
  if (await p.evaluate(() => sdInvGlobal())) await step(v + ': investigations', async () => { await btn(/^Investigations, /).click(); await notBlank(); await shot('v-' + v + '-investigations'); });
});

// 2. Requirements: header button, one requirement, a profile, the three questions
for (const v of ['requirements', 'monitoring']) groups.push(async ({ fresh, shot, step, btn, tab, has, go, notBlank, page }) => {
  await fresh(v); let p = page();
  await step(v + ': Requirements is a header button, not in the nav', async () => {
    if (await p.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Requirements' }).count()) throw new Error('still in the main nav');
    await btn(/^Requirements, \d+ need attention/).click(); await has('REQ-2041'); await shot('r-' + v + '-list'); });
  await step(v + ': open REQ-2041 and every tab', async () => { await p.evaluate(() => sdOpenReq('REQ-2041')); await has('Meridian Logistics and accounts in Limassol'); await shot('r-' + v + '-req');
    const t = p.getByRole('tab'); for (let i = 0; i < await t.count(); i++) { await t.nth(i).click(); await p.waitForTimeout(120); await notBlank(); } });
  await step(v + ': profile and Find more like this', async () => { await p.evaluate(() => sdOpenProfile('sbj')); await has('Marcus A. Delacroix'); await btn(/Find more like this/).first().click(); await p.getByRole('dialog').waitFor(); await shot('r-' + v + '-similar'); await p.keyboard.press('Escape'); });
  for (const q of ['I know nothing', 'Find more like this', 'Tell me more about this'])
    await step(v + ': ask “' + q + '”', async () => { await fresh(v); p = page(); await btn(new RegExp(q)).first().click(); await p.waitForTimeout(700); await notBlank(); await shot('r-' + v + '-ask-' + q.split(' ')[0].toLowerCase()); });
});

// 3. Monitoring: each workspace opens on its queue; work an alert through to closing it
for (const [ws, open, tools, alert] of [
  ['telemetry', 'Open Telemetry', ['Map & playback', 'Timeline', 'Areas', 'Meetings', 'Anomalies', 'Pattern of life', 'Fusion', 'Sources & quality'], /KYRENIA STAR met an unidentified/],
  ['travel', 'Open Travel', ['Itinerary', 'Name matching', 'Co-travellers', 'Watches'], /Hale and Delacroix at the same hotel/],
  ['finance', 'Open Finance', ['Transactions', 'In & out', 'Recurring', 'Counterparties'], /€46,000 to Limassol/]]) groups.push(async ({ fresh, shot, step, btn, tab, has, go, notBlank, page }) => {
  await fresh('monitoring'); const p = page();
  const count = async () => Number((await tab(/^Queue/).innerText()).replace(/\D/g, ''));
  let before;
  await step(ws + ': opens on the queue', async () => { await btn(open).click(); await has('From the last shift'); await has('How this workspace works'); before = await count(); await shot('q-' + ws + '-1-queue'); });
  await step(ws + ': every tool tab', async () => { for (const t of tools) { await tab(new RegExp('^' + t.replace(/[&]/g, '\\$&'))).click(); await p.waitForTimeout(150); await notBlank(); } await tab(/^Queue/).click(); });
  await step(ws + ': preview, start working', async () => { await p.getByRole('row', { name: alert }).click(); await has('Why it fired'); await shot('q-' + ws + '-2-preview'); await btn(/Start working/).click(); await p.getByRole('status', { name: 'Working on' }).waitFor(); await shot('q-' + ws + '-3-working'); });
  await step(ws + ': assessment closes the alert', async () => { await p.getByRole('status', { name: 'Working on' }).getByRole('button', { name: 'Write assessment' }).click(); await p.getByRole('dialog').waitFor(); await shot('q-' + ws + '-4-assess'); await btn('Send assessment').click(); await has('From the last shift'); if (await count() !== before - 1) throw new Error('queue count did not drop'); });
  await step(ws + ': done and dismiss', async () => { await btn(/Start working/).click(); await p.getByLabel('Mark done').selectOption('No further action'); await btn(/Start working/).click(); await p.getByRole('status', { name: 'Working on' }).getByLabel('Dismiss alert').selectOption({ index: 1 }); if (await count() !== before - 3) throw new Error('queue count did not drop'); });
  await step(ws + ': new rule with backtest', async () => { await btn(/New rule/).first().click(); await has(/Would have fired \d+/); await btn('Save rule').click(); });
  await step(ws + ': handover note', async () => { await p.getByLabel('Handover note').fill('Test note'); await btn('Add note').click(); await has('Test note'); });
  await step(ws + ': saved views', async () => { await tab(new RegExp('^' + tools[0].replace(/[&]/g, '\\$&'))).click(); await btn(/^Views/).click(); await p.getByRole('menuitem', { name: /Save current view/ }).click(); });
  await step(ws + ': viewer from a result', async () => { await go('dashboard'); await p.evaluate((w) => sdOpenWs(w), ws === 'finance' ? 'finmon' : ws); await btn(/Open the .* workspace/).click(); await has('From the last shift'); });
});
groups.push(async ({ fresh, shot, step, btn, tab, has, go, notBlank, page }) => {
await fresh('monitoring'); const p = page();
await step('telemetry: label a meeting', async () => { await p.evaluate(() => sdOpenMonitor('telemetry')); await tab(/^Meetings/).click(); await btn('Planned meeting').first().click(); await btn('Save').first().click(); await has(/Sent to data science/); });
await step('telemetry: draw an area', async () => { await tab(/^Areas/).click(); await btn(/Draw an area/).click(); const b = await p.locator('svg[aria-label^="Map of areas"]').boundingBox(); for (const [x, y] of [[.62, .55], [.75, .55], [.75, .7]]) await p.mouse.click(b.x + b.width * x, b.y + b.height * y); await p.getByLabel('Area name').fill('Test area'); await btn('Save area').click(); await has('Test area'); });

// 4. The embedded design system window (split into many files, D-165)
await step('design system window loads', async () => { await go('dashboard'); await btn('Account menu').click(); await p.getByRole('menuitem', { name: /Design system/ }).click(); await p.waitForTimeout(1200); await shot('design-system'); const t = await p.getByRole('dialog').innerText(); if (t.length < 2000 || /couldn.t|could not load/i.test(t.slice(0, 1500))) throw new Error('docs did not load (' + t.length + ' characters)'); });
});

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const results = []; let next = 0;
  await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (next < groups.length) { const i = next++; results[i] = await group(browser, groups[i]).catch((e) => ({ passed: 0, fails: ['group ' + i + ' stopped: ' + e.message.split('\n')[0]] })); } }));
  await browser.close();
  const fails = results.flatMap((r) => r.fails);
  console.log(results.reduce((n, r) => n + r.passed, 0) + ' steps passed, ' + fails.length + ' problems');
  fails.forEach((f) => console.log(' ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
