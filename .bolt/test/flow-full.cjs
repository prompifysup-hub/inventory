// Full click-through of the Warehouse template against its in-memory demo data.
// usage: node flow-full.cjs <baseUrl> <outPrefix>   (needs puppeteer-core and Edge)
// Navigation changes only the #hash after the first load, because demo changes live in memory.
const puppeteer = require('puppeteer-core');
const [base, out] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    headless: 'new',
    defaultViewport: { width: 1400, height: 900 },
  });
  const page = await browser.newPage();
  page.on('pageerror', (e) => { failures++; console.log('[pageerror]', e.message); });
  page.on('dialog', (d) => d.accept());
  const check = (name, ok) => { if (!ok) failures++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`); };
  const step = async (name, fn) => {
    try { await fn(); } catch (e) {
      failures++; console.log(`FAIL ${name}: ${e.message.slice(0, 180)}`);
      await page.screenshot({ path: `${out}-fail-${name.replace(/\W+/g, '_')}.png` });
    }
  };
  const visible = async (xp) => {
    for (const e of await page.$$(`xpath/${xp}`)) { const b = await e.boundingBox(); if (b && b.width > 0) return e; }
    return null;
  };
  const click = async (text, tag = '*') => {
    const e = await visible(`.//${tag}[normalize-space(.)='${text}']`);
    if (!e) throw new Error(`"${text}" not found`);
    await e.click(); await sleep(400);
  };
  const body = () => page.evaluate(() => document.body.innerText);
  const has = async (t) => (await body()).includes(t);
  const go = async (hash) => { await page.evaluate((h) => { window.location.hash = h; }, hash); await sleep(1300); };
  const rows = () => page.$$eval('tbody tr', (trs) => trs.map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()));
  const openRow = async (text) => {
    const row = await visible(`.//tbody//tr[contains(normalize-space(.), "${text}")]`);
    if (!row) throw new Error(`row "${text}" not found`);
    await row.click(); await sleep(1300);
  };
  // Pick an option in the n-th combobox of the form (autocomplete or select).
  const pick = async (index, text, typeFirst = true) => {
    const combos = await page.$$('form [role="combobox"]');
    const combo = combos[index < 0 ? combos.length + index : index];
    await combo.click(); await sleep(400);
    if (typeFirst) { await page.keyboard.type(text.slice(0, 5)); await sleep(800); }
    await click(text, '*[@role="option"]'); await sleep(300);
  };
  const type = async (name, value) => {
    const input = await page.$(`form [name="${name}"]`);
    await input.click({ clickCount: 3 }); await page.keyboard.press('Backspace'); await input.type(String(value)); await sleep(150);
  };
  const stockOf = async (reference) => {
    await go('/products');
    const row = (await rows()).find((r) => r.includes(reference));
    return row ? Number((row.match(/(-?\d+) (box|pcs|roll|kg|pallet|set)/) || [])[1]) : NaN;
  };

  await page.goto(`${base}/`, { waitUntil: 'networkidle2' }); await sleep(2000);

  await step('dashboard', async () => {
    check('stock value and items to reorder', (await has('Stock value')) && (await has('To reorder')));
    check('low-stock list and recent movements', (await has('Low stock (3)')) && (await has('Recent stock movements')));
  });

  await step('items list', async () => {
    await go('/products');
    check('6 items listed', (await rows()).length === 6);
    const right = await page.$$eval('button, a', (els) => Math.max(...els.filter((e) => /^(Create|Export)$/.test(e.innerText.trim())).map((e) => e.getBoundingClientRect().right)));
    check(`Create / Export fit on screen (right edge ${Math.round(right)}px)`, right > 0 && right <= 1400);
    await click('At or below reorder level', 'button'); await sleep(900);
    check('reorder filter shows the 3 low items', (await rows()).length === 3);
    await click('At or below reorder level', 'button'); await sleep(900);
  });

  await step('create an item', async () => {
    await go('/products/create');
    await type('sku', 'TST-001');
    await type('reference', 'Test widget');
    await type('stock', 5);
    await click('Save', 'button'); await sleep(1500);
    await go('/products');
    check('new item listed with its opening stock (5)', (await rows()).some((r) => r.includes('Test widget') && / 5\b/.test(r)));
    await go('/stock_movements');
    check('opening stock is booked as a movement', (await rows()).some((r) => r.includes('Test widget') && r.includes('Opening stock') && r.includes('+5')));
  });

  await step('reorder from an item page', async () => {
    await go('/products');
    await openRow('Packing tape 50mm');
    await click('Reorder'); await sleep(1500);
    const form = await page.$eval('form', (f) => f.innerText);
    check('purchase order form opens with the item filled in', form.includes('Packing tape 50mm'));
    await go('/products');
  });

  await step('stock out larger than stock is refused', async () => {
    await go('/stock_movements/create');
    await pick(0, 'Hex bolt M8x40');
    await pick(1, 'Stock out', false);
    await type('quantity', 50);
    await click('Save', 'button'); await sleep(1500);
    check('"Not enough stock" message', await has('Not enough stock'));
    check('stock unchanged (6)', (await stockOf('Hex bolt M8x40')) === 6);
  });

  await step('stock out within stock', async () => {
    await go('/stock_movements/create');
    await pick(0, 'Hex bolt M8x40');
    await pick(1, 'Stock out', false);
    await type('quantity', 2);
    await click('Save', 'button'); await sleep(1500);
    check('stock 6 → 4', (await stockOf('Hex bolt M8x40')) === 4);
  });

  await step('transfer moves the item', async () => {
    await go('/stock_movements/create');
    await pick(0, 'Hex nut M8');
    await pick(1, 'Transfer', false);
    await pick(-1, 'B-02-01');
    await click('Save', 'button'); await sleep(1500);
    await go('/products');
    const row = (await rows()).find((r) => r.includes('Hex nut M8'));
    check('Hex nut M8 is now in B-02-01, stock unchanged', row.includes('B-02-01') && row.includes('42 box'));
  });

  await step('receive a purchase order', async () => {
    await go('/purchase_orders');
    await openRow('PO-1002');
    check('the form has no status field', !(await page.$('form [name="status"]')));
    await click('Mark as received', 'button'); await sleep(2000);
    check('received view is read-only (no Save button)', (await has('A received order can')) && !(await visible(".//button[normalize-space(.)='Save']")));
    check('no Mark as received button any more', !(await visible(".//button[normalize-space(.)='Mark as received']")));
    check('Hex bolt stock 4 + 20 = 24', (await stockOf('Hex bolt M8x40')) === 24);
  });

  await step('a received order has no delete', async () => {
    await go('/purchase_orders');
    await openRow('PO-1001');
    check('no Delete button on a received order', !(await visible(".//button[normalize-space(.)='Delete']")));
  });

  await step('cancel a draft order', async () => {
    await go('/purchase_orders');
    await openRow('PO-1003');
    await click('Cancel order', 'button'); await sleep(1500);
    check('order is cancelled and read-only', (await has('Cancelled: this order')) && !(await visible(".//button[normalize-space(.)='Save']")));
  });

  await step('create a purchase order', async () => {
    await go('/purchase_orders/create');
    await pick(0, 'PackRight');
    // The form starts with one empty item line.
    await pick(1, 'Packing tape 50mm');
    await type('items.0.quantity', 10);
    await type('items.0.unit_cost', 2);
    await click('Save', 'button'); await sleep(1800);
    await go('/purchase_orders');
    check('new order listed as Draft', (await rows()).some((r) => r.includes('PackRight') && r.includes('Draft') && r.includes('$20.00')));
  });

  await step('delete rules for items', async () => {
    await go('/products');
    await openRow('Hex bolt M8x40');
    await click('Delete', 'button'); await sleep(800);
    const confirm = await visible(".//*[@role='dialog' or @role='alertdialog']//button[normalize-space(.)='Confirm' or normalize-space(.)='Delete']");
    if (confirm) { await confirm.click(); await sleep(1500); }
    check('an item with history is not deleted (message shown)', await has("can't be deleted"));
    await go('/products');
    check('Hex bolt M8x40 still listed', (await rows()).some((r) => r.includes('Hex bolt M8x40')));
    await go('/products/create');
    await type('sku', 'TMP-001');
    await type('reference', 'Temporary item');
    await click('Save', 'button'); await sleep(1500);
    await go('/products');
    await openRow('Temporary item');
    await click('Delete', 'button'); await sleep(800);
    const confirm2 = await visible(".//*[@role='dialog' or @role='alertdialog']//button[normalize-space(.)='Confirm' or normalize-space(.)='Delete']");
    if (confirm2) { await confirm2.click(); await sleep(1500); }
    await go('/products');
    check('an item without history is deleted', !(await rows()).some((r) => r.includes('Temporary item')));
  });

  await step('categories', async () => {
    await go('/categories');
    check('categories as a table with item counts, no images', (await rows()).some((r) => /Fasteners 2/.test(r)) && (await page.$$('main img')).length === 0);
    await openRow('Fasteners');
    check('category page lists its items', (await has('Hex nut M8')) && (await has('FST-M8-NUT')));
    await go('/categories/create');
    await type('name', 'Tools');
    await click('Save', 'button'); await sleep(1500);
    await go('/categories');
    check('new category listed', (await rows()).some((r) => r.startsWith('Tools')));
  });

  await step('suppliers and locations', async () => {
    await go('/suppliers/create');
    await type('name', 'Acme Supply');
    await click('Save', 'button'); await sleep(1500);
    await go('/suppliers');
    check('new supplier listed', (await rows()).some((r) => r.includes('Acme Supply')));
    await go('/locations/create');
    await type('code', 'C-09-01');
    await type('warehouse', 'Main');
    await click('Save', 'button'); await sleep(1500);
    await go('/locations');
    check('new location listed', (await rows()).some((r) => r.includes('C-09-01')));
  });

  const deleteRecord = async (list, rowText) => {
    await go(list);
    await openRow(rowText);
    await click('Delete', 'button'); await sleep(800);
    const confirm = await visible(".//*[@role='dialog' or @role='alertdialog']//button[normalize-space(.)='Confirm' or normalize-space(.)='Delete']");
    if (confirm) { await confirm.click(); await sleep(1500); }
  };

  await step('records in use cannot be deleted', async () => {
    await deleteRecord('/locations', 'B-02-01');
    check('a location holding items is refused', await has('is still used by'));
    await go('/locations');
    check('B-02-01 still listed', (await rows()).some((r) => r.includes('B-02-01')));
    await deleteRecord('/suppliers', 'PackRight');
    check('a supplier with items / orders is refused', await has('is still used by'));
    await deleteRecord('/locations', 'C-09-01');
    await go('/locations');
    check('an unused location is deleted', !(await rows()).some((r) => r.includes('C-09-01')));
  });

  await browser.close();
  console.log(failures ? `\n${failures} FAILED` : '\nall passed');
  process.exit(failures ? 1 : 0);
})();
