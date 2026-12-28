// Clicks through the structured-data prototype in a real browser and reports every page or script error.
// Groups run side by side, each in its own browser context, so the whole run takes well under a minute.
// Usage: node click-through.cjs [prototype.html] [screenshot-dir]   ONLY=8,9 runs just those groups (counted from 0)     (npm install in ../build first; needs Google Chrome)
const path = require('path'), fs = require('fs');
const { chromium } = require('../build/node_modules/playwright-core');
const FILE = path.resolve(process.argv[2] || path.join(__dirname, '../IMIN-prototype.html'));
const SHOTS = process.argv[3] && path.resolve(process.argv[3]);
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const AT_ONCE = Math.max(2, Math.min(6, Math.floor(require('os').cpus().length / 2)));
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

// 4. Explorer: one table for file facts and what the files say (D-172)
groups.push(async ({ fresh, shot, step, btn, tab, has, go, notBlank, page }) => {
  await fresh('explore'); const p = page(), view = (n) => p.getByRole('group', { name: 'View' }).or(p.getByRole('radiogroup', { name: 'View' })).getByLabel(n, { exact: true });
  const table = p.getByRole('region', { name: 'Results table' }), want = async (loc, n, what) => { const c = await loc.count(); if (c !== n) throw new Error(what + ': expected ' + n + ', got ' + c); };
  const openAt = async (loc) => { await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(250); await loc.click(); }; // menus in the table close when it scrolls
const pick = async (n) => { await btn(/^Table view:/).click(); await p.locator('.rxt-tv__pick', { hasText: n }).click(); };
  const col = (n) => table.getByRole('columnheader', { name: n });
  await step('table: Standard shows file facts and reads nothing', async () => { await p.evaluate(() => __runSearch('finance')); await p.waitForTimeout(1000); if (await view('Extract').count()) throw new Error('the Extract view is still offered'); await view('Table').click(); await col(/^Modified/).waitFor(); await want(p.locator('.rxx-note'), 0, 'reading notes'); await shot('x-0-standard'); });
  await step('table: put a content column beside the facts, then undo', async () => { await btn('Add column').click(); await p.getByRole('dialog').getByLabel('Key takeaway').check(); await p.keyboard.press('Escape'); await has(/The Q3 reforecast lowers/); await col(/^Status/).waitFor(); await btn('Table view: Standard, changed').click(); await shot('x-0-mixed'); await btn('Undo', { exact: true }).click(); await want(col(/Key takeaway/), 0, 'takeaway columns'); await btn('Table view: Standard').waitFor(); });
  await p.reload(); await p.waitForTimeout(900); // nothing read yet
  await p.keyboard.press('Escape');
  await step('table: Key details reads the files one by one', async () => { await p.evaluate(() => __runSearch('finance')); await p.waitForTimeout(1000); await view('Table').click(); await pick('Key details'); await has(/Ask Donovan is reading 11 files/); await shot('x-1-reading'); await has(/10 of 1,755 files read by Ask Donovan/); await has(/The Q3 reforecast lowers operating costs by about 4.2%/); await shot('x-2-ready'); });
  await step('table: a file that failed can be read again', async () => { await has('1 file couldn’t be read.'); await btn('Try reading Q3 Investor Call.m4a again').click(); await has(/finance is expected to close the quarter/); await want(p.getByText('Couldn’t read this file.'), 0, 'failed rows'); });
  await step('table: source shows the passage', async () => { await openAt(btn('Source: Message of Facture — virement trimestriel.eml').first()); await has('Human translation'); await shot('x-3-source'); await p.keyboard.press('Escape'); });
  await step('table: ask a question of every file', async () => { await btn('Add column').click(); await btn('Ask').and(p.locator('[type=submit]')).click(); await has('Type a question first.'); await p.getByLabel('Ask every file a question').fill('Does it mention legal advice?'); await p.keyboard.press('Enter'); await has('Asks for legal review of two line items'); await has('Not found in this file'); await shot('x-4-question'); });
  await step('table: same question twice is refused', async () => { await btn('Add column').click(); await p.getByLabel('Ask every file a question').fill('does it mention LEGAL advice?'); await p.keyboard.press('Enter'); await has('You already have a column for this question.'); await p.keyboard.press('Escape'); });
  await step('table: a question with no answer shows the closest passage', async () => { await btn('Add column').click(); await p.getByLabel('Ask every file a question').fill('What colour is the logo?'); await p.keyboard.press('Enter'); await has(/No direct answer/); await btn('Remove the What colour is the logo? column').click(); });
  await step('table: remove a column and bring it back', async () => { await btn('Remove the Summary column').click(); await want(table.getByRole('columnheader', { name: /Summary/ }), 0, 'Summary columns'); await btn('Add column').click(); await p.getByRole('dialog').getByLabel('Summary').check(); await p.keyboard.press('Escape'); await want(table.getByRole('columnheader', { name: /Summary/ }), 1, 'Summary columns'); });
  await step('table: add a tag and a folder', async () => { await openAt(btn('Add a tag to finance_export.py')); await p.getByLabel('New tag').fill('Scripts'); await p.keyboard.press('Enter'); await p.keyboard.press('Escape'); await want(table.getByText('Scripts', { exact: true }), 1, 'Scripts tags'); await openAt(btn('Add finance_export.py to a folder')); await p.getByRole('menuitemcheckbox', { name: 'Engineering' }).click(); await p.keyboard.press('Escape'); await want(table.getByText('Engineering', { exact: true }), 1, 'Engineering folders'); });
  await step('table: tick files for bulk actions', async () => { await p.getByLabel('Select finance_export.py').check(); await p.getByRole('toolbar', { name: 'Bulk selection' }).waitFor(); await p.getByLabel('Select all files').click(); await has('11 selected'); await shot('x-5-bulk'); await btn('Cancel').click(); });
  await step('table: open a file and come back', async () => { await btn('finance_export.py').first().click(); await btn('Close file').click(); await table.waitFor(); });
  await step('table: type a filter on what the files say, and see what it misses', async () => { const f = p.getByLabel('Filter Key takeaway'); await f.click(); await p.keyboard.type('142,500', { delay: 30 }); if (await f.inputValue() !== '142,500') throw new Error('typing lost its place: ' + await f.inputValue()); await want(table.locator('tbody tr'), 2, 'matching files'); await has(/This filter only covers the 11 files read so far, out of 1,755/); await shot('x-6-filter'); });
  await step('table: read the rest, stop, and finish', async () => { await btn('Read the other 1,744').click(); await has(/Reading the rest:/); await btn('Stop').click(); await btn(/^Read the other/).click(); await p.getByText(/All 1,755 files read/).waitFor({ timeout: 9000 }); await shot('x-7-all-read'); await btn('Clear the Key takeaway filter').click(); await want(table.locator('tbody tr'), 11, 'files'); });
  await step('table: filter by a tag you added', async () => { const f = btn(/^Filter Tags/); await openAt(f); await p.getByRole('dialog').getByLabel('Scripts').check(); await p.keyboard.press('Escape'); await want(table.locator('tbody tr'), 1, 'files tagged Scripts'); await btn('Clear all filters').click(); });
  await step('table: the view sets the row size, with no switch for it', async () => { await want(p.getByLabel('Row size'), 0, 'row size switches'); await want(p.locator('.rxt-table.is-full'), 1, 'full tables'); await pick('Standard'); await want(p.locator('.rxt-table.is-compact'), 1, 'compact tables'); await shot('x-8-standard'); await pick('Key details'); await want(p.locator('.rxt-table.is-full'), 1, 'full tables'); await shot('x-9-key'); });
  await step('table: save your columns as a new view', async () => { await btn(/^Table view: Key details, changed/).click(); await btn('Save as new view').click(); await p.getByRole('dialog').getByLabel('Name', { exact: true }).fill('Legal check'); await shot('x-10-save'); await btn('Save view').click(); await btn('Table view: Legal check').waitFor(); await col(/Does it mention legal advice/).waitFor(); await btn('Remove the Summary column').click(); await btn(/Legal check, changed/).click(); await btn('Save changes').click(); await btn('Table view: Legal check').waitFor(); await want(col(/Summary/), 0, 'Summary columns'); });
  await step('table: click a compact row to open the file', async () => { await want(p.locator('.rxt-table.is-full'), 1, 'full tables in the saved view'); await pick('Standard'); await table.getByRole('row', { name: /RE: Q3 Close/ }).locator('td').last().click({ position: { x: 60, y: 10 } }); await btn('Close file').click(); await table.waitFor(); });
  await step('table: no matches', async () => { await p.getByRole('tablist').first().getByRole('tab', { name: /^Code/ }).click(); await tab(/^Blocked/).click(); await has('No files match these filters'); });
});

// 5. The embedded design system window (split into many files, D-165)
await step('design system window loads', async () => { await go('dashboard'); await btn('Account menu').click(); await p.getByRole('menuitem', { name: /Design system/ }).click(); await p.waitForTimeout(1200); await shot('design-system'); const t = await p.getByRole('dialog').innerText(); if (t.length < 2000 || /couldn.t|could not load/i.test(t.slice(0, 1500))) throw new Error('docs did not load (' + t.length + ' characters)'); });
});

// 5. Explorer: the Graph view (D-170)
groups.push(async ({ fresh, shot, step, btn, has, page }) => {
  await fresh('monitoring'); const p = page(), node = (n) => p.locator('.gx-main').getByRole('button', { name: new RegExp('^' + n + ', \\d+ connection') }), side = p.getByRole('complementary', { name: 'Details' });
  const gone = async (loc, what) => { if (await loc.count()) throw new Error(what + ' is still there'); };
  await step('graph: open it from the search results', async () => { await p.evaluate(() => __runSearch('Delacroix')); await p.waitForTimeout(600); await btn('See how these connect').click(); await shot('g-0-loading'); await side.getByText('Finance director, Meridian Logistics').waitFor(); await shot('g-1-person'); });
  await step('graph: show more connections', async () => { await gone(node('Cabinet Martel'), 'Cabinet Martel'); await btn('Show 2 more').click(); await node('Cabinet Martel').waitFor(); await shot('g-2-more'); });
  await step('graph: loading more can fail, then works', async () => { await node('A\\. Kyriakou').click(); await btn('Show 1 more').click(); await has('Couldn’t load more connections'); await shot('g-3-failed'); await btn('Try again').click(); await p.getByText('Couldn’t load more connections').waitFor({ state: 'detached' }); await gone(btn(/^Show \d more$/), 'the Show more button'); });
  await step('graph: a connection shows its evidence and opens the source', async () => { await node('Limassol acct ••4471').click(); await side.getByRole('button', { name: /^Meridian Logistics/ }).click(); await side.getByRole('heading', { name: 'What this rests on' }).waitFor(); await shot('g-4-edge'); await side.getByRole('button', { name: /wire_instructions/ }).click(); await side.getByText('first thing tomorrow').waitFor(); await shot('g-5-source'); await side.getByRole('button', { name: 'Back' }).click(); });
  await step('graph: click a line, then empty space', async () => { await btn('All connections').click(); await has('How these connect'); });
  await step('graph: how two names link up', async () => { await node('Marcus A. Delacroix').click(); await p.getByLabel('Find how it links to').selectOption('star'); await has('The shortest route is 3 connections'); await shot('g-6-route'); });
  await step('graph: find a name, and one that isn’t there', async () => { const f = p.getByLabel('Search for a name'); await f.fill('Banque'); await f.press('Enter'); await side.getByRole('heading', { name: 'Banque Léman' }).waitFor(); await f.fill('zzz'); await f.press('Enter'); await has('No name here matches “zzz”'); await btn('Clear the search').click(); });
  await step('graph: hide every kind, then show everything', async () => { await btn(/^Show/).first().click(); for (const i of await p.getByRole('menuitemcheckbox').all()) if (await i.getAttribute('aria-checked') === 'true') await i.click(); await p.keyboard.press('Escape'); await has('Everything is hidden'); await shot('g-7-hidden'); await btn('Show everything').first().click(); await node('Meridian Logistics').waitFor(); });
  await step('graph: hide one name', async () => { await node('Helios Holdings').click(); await btn('Hide from graph').click(); await gone(node('Helios Holdings'), 'Helios'); await has('1 hidden'); await btn('Show everything').click(); await node('Helios Holdings').waitFor(); });
  await step('graph: move a circle and pan with the keyboard and mouse', async () => { const n = node('KYRENIA STAR'), a = await n.boundingBox(); await n.focus(); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); const b = await n.boundingBox(); if (b.x >= a.x) throw new Error('the arrow key did not move it');
    const m = async () => (await node('Meridian Logistics').boundingBox()).x, x0 = await m(), bx = await p.locator('.gx-board').boundingBox(); await p.mouse.move(bx.x + 40, bx.y + 300); await p.mouse.down(); await p.mouse.move(bx.x + 140, bx.y + 300, { steps: 4 }); await p.mouse.up(); if (Math.abs(await m() - x0 - 100) > 3) throw new Error('dragging did not move the graph'); await btn('Zoom in').click(); await btn('Fit').click(); await p.waitForTimeout(400); });
  await step('graph: ask about it', async () => { await node('Kyrenia Marine Ltd').click(); await btn('Ask about this').click(); await p.getByRole('heading', { name: 'Kyrenia Marine Ltd', exact: true }).waitFor({ timeout: 9000 }); });
});

// 6. AI answers (D-171)
groups.push(async ({ fresh, shot, step, btn, has, page }) => {
  await fresh('monitoring'); let p = page(); const refs = () => p.getByRole('complementary', { name: 'References' }), thread = () => p.getByRole('region', { name: 'Conversation' });
  const ready = () => p.waitForFunction(() => AN.turns.length && AN.turns[AN.turns.length - 1].state !== 'work', null, { timeout: 12000 });
  const ask = async (q) => { await p.getByLabel('Your question').fill(q); await p.keyboard.press('Enter'); };
  await step('answers: ask from the home page, steps show while it works', async () => { await p.getByPlaceholder(/Ask anything/).fill('Who was Delacroix calling in the days before the Limassol transfer?'); await p.keyboard.press('Enter'); await has(/Searching 1,755 files/); await shot('a-1-working'); await ready(); await has('One Cyprus mobile stands out'); await shot('a-2-calls'); });
  await step('answers: each call cites the record it is in', async () => { const r = p.locator('.an-time li li', { hasText: '22:38' }); await r.getByRole('button', { name: /call log/i }).waitFor(); await p.locator('.an-time li li', { hasText: '23:12' }).getByRole('button', { name: /Carrier records/ }).waitFor(); });
  await step('answers: a citation opens the source', async () => { await thread().getByRole('button', { name: /^Source \d+: Lyon_office/ }).first().click(); await btn('Read in source').click(); await refs().getByText('Full text').waitFor(); await btn('Next passage').click(); await refs().getByRole('button', { name: 'R. Hale' }).click(); await has(/“R\. Hale”, 1 of/); await shot('a-3-source'); await refs().getByRole('button', { name: 'References', exact: true }).click(); });
  await step('answers: chart as a table', async () => { await btn('Show table').first().click(); await btn('Show chart').first().waitFor(); });
  await step('answers: add a map and pick a place', async () => { await refs().getByRole('button', { name: /^Map/ }).click(); await btn(/^Limassol, /).click(); await shot('a-4-map'); });
  await step('answers: compare picked sources', async () => { await p.getByLabel(/^Select /).nth(0).check(); await p.getByLabel(/^Select /).nth(1).check(); await btn('Compare details').click(); await has('Key details from 2 sources'); await shot('a-5-compare'); });
  await step('answers: follow-up weighs the sources', async () => { await ask('Did Delacroix arrange the Limassol transfer?'); await ready(); await has('He gave the instruction. Who decided isn’t clear'); await has('Supports it'); await shot('a-6-weighed'); });
  await step('answers: how the count was made', async () => { await btn('How it was counted').first().click(); await has('not from the AI'); });
  await step('answers: say what was wrong', async () => { await btn('Bad answer').last().click(); const s = btn('Send'); if (await s.isEnabled()) throw new Error('Send works with no reason picked'); await p.locator('.an-pop .chip').first().click(); await s.click(); });
  await step('answers: nothing found', async () => { await ask('What colour is the sky?'); await ready(); await has('Nothing you can open answers this'); await shot('a-7-none'); });
  await step('answers: it fails, then works', async () => { await p.evaluate(() => { window.__failNextAnswer = true; }); await ask('Where did the Q2 retainer go?'); await ready(); await has('The answer didn’t finish'); await shot('a-8-failed'); await btn('Try again').click(); await ready(); await has('It went to an account in Limassol'); });
  await step('answers: stop, then continue', async () => { await ask('Tell me more about A. Kyriakou'); await btn('Stop').click(); await has('You stopped this answer.'); await shot('a-9-stopped'); await btn('Continue').click(); await ready(); });
  await step('answers: new question, then back to the earlier one', async () => { await btn('New question').click(); await has('What do you want to find out?'); await shot('a-10-empty'); await btn('Earlier').click(); await p.getByRole('menuitem').first().click(); await has('One Cyprus mobile stands out'); });
  await step('answers: a file that couldn’t be read', async () => { await btn('New question').click(); await ask('What do the Q3 finance reports say?'); await ready(); await btn(/couldn’t be read/).click(); await has(/It isn’t part of this answer/); await refs().getByText(/^Also found/).click(); await has(/Couldn’t read this file/); await shot('a-11-unread'); });
  await step('answers: quick answer, then the full one', async () => { await btn('New question').click(); await btn('Full answer').click(); await p.getByRole('menuitemradio', { name: /Quick/ }).click(); await ask('Where did the Q2 retainer go?'); await ready(); await btn('Show the full answer').click(); await ready(); await has('Where the trail stops'); });
  await step('answers: on a phone the references open over the thread', async () => { await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300); const h = (await p.locator('.an-box').boundingBox()).height; if (h > 130) throw new Error('question box is ' + Math.round(h) + 'px tall'); const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) throw new Error('page is ' + over + 'px too wide'); await shot('a-12-phone'); await btn('References').first().click(); await p.getByRole('dialog', { name: 'References' }).waitFor(); await shot('a-13-phone-refs'); });
});

// 7. Explorer: the start page, one search seen as Data, Graph or Map, and the preference (D-173)
groups.push(async ({ fresh, shot, step, btn, has, page }) => {
  await fresh('monitoring'); const p = page(), side = p.getByRole('complementary', { name: 'Details' }), H = (n) => side.getByRole('heading', { name: n, exact: true });
  const explore = () => p.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Explore', exact: true }).click(), sw = (n) => p.getByLabel('Explorer view').getByText(n, { exact: true }).click();
  const start = () => p.getByRole('heading', { name: 'What do you have to start with?' }).waitFor(), must = (v, m) => { if (!v) throw new Error(m); };
  await step('explorer: opens on the start page', async () => { await explore(); await start(); must(await p.locator('h1').first().innerText() === 'Explorer', 'the title is not Explorer'); await shot('e-0-start'); });
  await step('explorer: a name opens the graph and asks once', async () => { await p.getByLabel('A name or a number').fill('kyriakou'); await p.keyboard.press('Enter'); await H('A. Kyriakou').waitFor(); await has('Open Explorer on Graph every time?'); await shot('e-1-graph'); });
  await step('explorer: the name stays on the map and in the data', async () => { await btn('Show on map').click(); await H('A. Kyriakou').waitFor(); await p.getByRole('button', { name: 'Limassol, 1 record' }).waitFor(); await sw('Data'); await p.waitForTimeout(900); must(await p.getByLabel('Search', { exact: true }).inputValue() === 'Kyriakou', 'the search was lost'); });
  await step('explorer: not now means it does not ask again', async () => { await btn('Not now').click(); await explore(); await start(); await btn('Start with the map').click(); await H('What happened where').waitFor(); must(!await p.getByText(/every time\?/).count(), 'asked twice'); });
  await step('explorer: pick a place, open a source, pick a name', async () => { await btn(/^Limassol, /).click(); await H('Limassol').waitFor(); await side.getByRole('button', { name: /^Hires a car/ }).click(); await side.getByText('Full text').waitFor(); await side.getByRole('button', { name: 'Back', exact: true }).click(); await side.getByRole('button', { name: 'KYRENIA STAR' }).click(); await H('KYRENIA STAR').waitFor(); await shot('e-2-map'); });
  await step('explorer: a name with no place says why', async () => { const f = p.getByLabel('Search for a place or a name'); await f.fill('Helios'); await f.press('Enter'); await has(/Helios Holdings is in London/); await f.fill('zzz'); await f.press('Enter'); await has(/No place or name here matches/); });
  await step('explorer: hide everything on the map, then show it', async () => { await btn(/^Show/).first().click(); for (const i of await p.getByRole('menuitemcheckbox').all()) await i.click(); await p.keyboard.press('Escape'); await has('Everything is hidden.'); await btn('Show everything').first().click(); await btn(/^Geneva, /).waitFor(); });
  await step('explorer: the map fails, then loads', async () => { await p.evaluate(() => { window.__failNextMap = true; exOpen({ view: 'map' }); }); await has('Couldn’t load the map'); await shot('e-3-failed'); await btn('Try again').click(); await btn(/^Geneva, /).waitFor(); });
  await step('explorer: a preference skips the start page, and switching doesn’t change it', async () => { await p.evaluate(() => __setPage('preferences')); await p.getByLabel('Explorer opens on').getByText('Data').click(); await explore(); await has('What are you looking for?'); await sw('Graph'); await H('How these connect').waitFor(); await explore(); await has('What are you looking for?'); });
  await step('explorer: other links still open the lists', async () => { await p.evaluate(() => { prefSave({ exploreOpens: 'map' }); __runSearch('finance'); }); await btn('Clear the search').click(); await has('What are you looking for?'); });
  await step('explorer: the welcome sets it too', async () => { await p.evaluate(() => { const o = document.querySelector('mcaap-onboarding'); o.openWelcome(); o.wStep = 3; o.render(); }); await btn(/^Graph I usually/).click(); must(await p.evaluate(() => IMIN_PREFS.exploreOpens) === 'graph', 'not saved'); await btn('Continue').click(); await has(/You’re all set/); await p.keyboard.press('Escape'); });
});

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const only = (process.env.ONLY || '').split(',').filter(Boolean).map(Number); if (only.length) groups.splice(0, groups.length, ...only.map((i) => groups[i]));
  const results = []; let next = 0;
  await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (next < groups.length) { const i = next++; results[i] = await group(browser, groups[i]).catch((e) => ({ passed: 0, fails: ['group ' + i + ' stopped: ' + e.message.split('\n')[0]] })); } }));
  await browser.close();
  const fails = results.flatMap((r) => r.fails);
  console.log(results.reduce((n, r) => n + r.passed, 0) + ' steps passed, ' + fails.length + ' problems');
  fails.forEach((f) => console.log(' ✗ ' + f));
  process.exit(fails.length ? 1 : 0);
})();
