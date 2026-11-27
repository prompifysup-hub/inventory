# Warehouse template — function spec

The reference for what this template does, screen by screen, button by button. Every change to the
template must keep this spec true, and the test checklist at the end must pass before a change is
pushed. Kept in `.bolt/`, which Prompify does not import into the user's project (no token cost).

How each wizard answer changes the template is in `.bolt/wizard/` — see its README.

Based on Marmelab's shadcn-admin-kit demo (MIT). React 19 + Vite + TypeScript + Tailwind 4 + ra-core
(react-admin's headless core) + FakeRest in the browser. The components (List, DataTable, forms,
buttons, sidebar…) come from the package **`prompify-admin-kit`** (repo prompifysup-hub/admin-kit),
installed from `https://codeload.github.com/prompifysup-hub/admin-kit/tar.gz/refs/tags/v1.0.0` — the
only kind of URL besides the npm registry that installs inside Prompify's in-browser preview. The
package is not edited by the AI (it is in `node_modules`); screens import from
`prompify-admin-kit/admin` and `prompify-admin-kit/ui/<name>`.

---

## 1. Who uses it

| Role | Where | Signs in? |
|---|---|---|
| **Warehouse staff** | Everything | No login. Anyone with the link can use it; the header avatar shows `CURRENT_USER` (src/providers/authProvider.ts, "Warehouse team"). |

There is no customer-facing part.

---

## 2. Screens

Layout (from the package): a sidebar with the app title (`title` in App.tsx) and one link per resource
in the order of the `<Resource>` elements (Items, Stock movements, Purchase orders, Suppliers,
Locations, Categories) plus Dashboard; a header with breadcrumbs, a light / dark switch, a refresh
button and the user avatar. Routes are hash routes (`/#/products`, `/#/products/<id>` …). Lists have
search / filters, sortable columns, pagination ("Rows per page") and row selection with bulk delete
unless stated otherwise; **Export** downloads the filtered rows as CSV.

### 2.1 Dashboard — /
- Welcome card: title, short explanation, **Add an item** (→ /products/create), **New purchase order**
  (→ /purchase_orders/create), an illustration.
- **Stock value** (Σ stock × unit cost in APP.currency; → Items) and **To reorder** (number of low-stock items;
  → Items filtered on low stock).
- **Low stock (n)**: up to 8 items at or below their reorder level, lowest stock first (name, SKU,
  reorder level, stock in red; click → the item); "Everything is above its reorder level." when none;
  **See all low-stock items**.
- **Recent stock movements**: the latest 6 (item, reason, +n / −n); **See all movements**.

### 2.2 Items — /products
- Columns: SKU, Material ID, Reference (name), Category, Location, Stock (with unit; red when low),
  Reorder level. Default sort SKU.
- Filters: search (name, SKU, material ID), Category, Location. Actions: **At or below reorder level**
  (toggle), **Create**, **Export**. Row click → edit.
- **Create** (/products/create): SKU (required), Material ID, Reference (required), Unit (pcs, box,
  pallet, kg, g, l, m, roll, set), Category, Location, Supplier, Unit cost, Reorder level, **Opening
  stock**, Description. Opening stock is booked as a "Stock in — Opening stock" movement.
- **Edit** (/products/<id>): the same fields except stock (stock changes only through movements);
  **Save**, **Delete** (refused when the item has movements or purchase-order lines: "… has stock
  movements or purchase orders, so it can't be deleted. Set its stock to 0 instead.").
  Side panel (wide screens): current stock (red when low), "Reorder level n · Low stock", supplier
  link, **Adjust stock** (→ new movement with the item selected), **Reorder** (→ new purchase order
  with the item, its unit cost and supplier filled in), **Stock history** (latest 15 movements).

### 2.3 Stock movements — /stock_movements
- Columns: Date (with time), Item (link), Type badge (Stock in / Stock out / Adjustment / Transfer),
  Quantity (+n green / −n red), To (location, transfers), Reason, Reference. Newest first. Filters:
  item, type. Actions: **Adjust stock** (create), **Export**. No row click, no bulk delete
  (movements are the history).
- **Create** ("Adjust stock"): Item (required), Type (required), Quantity (required), Move to location
  (only and required for Transfer), Reason, Reference. Saving applies the rules in §4. Opened from an
  item page it returns to that item.

### 2.4 Purchase orders — /purchase_orders
- Columns: Reference, Order date, Supplier, Expected, Status badge, Items (total quantity), Total (APP.currency).
  Filters: search, supplier, status. **Create**, **Export**.
- **Create**: Reference (empty = "PO-" + number), Supplier (required), Order date (today), Expected,
  Items (at least one line: item, quantity ≥ 1, unit cost ≥ 0; add / remove / reorder lines), the
  running Total, Notes. Saved as **Draft**; opens the order.
- **Edit — Draft / Ordered**: the same form with **Save** and **Delete**, and in the header: status
  badge, **Mark as ordered** (draft only), **Mark as received** (needs at least one line), **Cancel
  order** (asks "Cancel this purchase order? It can't be reopened.").
- **Received / Cancelled**: read-only summary (reference, supplier, date, total, the lines with item
  links, notes) and the note "Received: these items are in stock. A received order can't be changed or
  deleted." / "Cancelled: this order can't be changed…". No Save, no Delete.

### 2.5 Suppliers — /suppliers
- Columns: Name, Contact, Email, Phone, City, number of items. Search. **Create**, **Export**.
- Form: Name (required), Contact, Email (valid email), Phone, City, Address, Country, Notes.
- Edit page side panel: the supplier's items (stock badge, red when low; click → item) and purchase
  orders (status; click → order).
- Delete refused while items or purchase orders use the supplier ("… is still used by 2 items and 1
  purchase orders. Change or move those first.").

### 2.6 Locations — /locations
- Columns: Code, Warehouse, Zone, Type, number of items. Search. **Create**.
- Form: Code (required, e.g. A-01-03), Warehouse (required), Zone, Type (storage, receiving, shipping,
  quarantine; default storage), Notes.
- Delete refused while items are stored there or transfers point to it.

### 2.7 Categories — /categories
- Columns: Name, number of items. Search. **Create**.
- Edit page: Name (required) and the category's items (name, SKU, stock — red when low; click → item;
  "No items in this category yet.").
- Delete refused while items use the category.

---

## 3. Data

Created by the AI in one `<boltAction type="data">`; reached only through the data provider
(`src/providers/index.ts` → `api.ts`): all tables in `TABLES` are loaded into an in-browser FakeRest
database at start-up; every create / update / delete is written to Prompify first, then applied in the
browser. Every row also has `id` (uuid), `created_at`, `updated_at`.

| Table | Columns |
|---|---|
| **categories** | name text required |
| **suppliers** | name text required, contact_name, email, phone, address, city, country, notes |
| **locations** | code text required, warehouse text required, zone, location_type (storage / receiving / shipping / quarantine), notes |
| **products** (items) | sku text required, material_id, reference text required (the name), unit, category_id → categories, location_id → locations, supplier_id → suppliers, cost numeric, stock integer, reorder_level integer, description |
| **purchase_orders** | reference, supplier_id → suppliers, date, expected_date timestamptz, status (draft / ordered / received / cancelled), items jsonb `[{ product_id, quantity, unit_cost }]`, total numeric, notes |
| **stock_movements** | product_id → products, to_location_id → locations, type (in / out / adjustment / transfer), quantity integer (+ adds, − removes, 0 for transfers), reason, reference, date timestamptz |

Computed in the browser (not stored): `low_stock` = stock ≤ reorder_level.
**Sample-data linking:** purchase-order lines may name their item (`{"product": "Hex bolt M8x40",
"quantity": 20, "unit_cost": 0.4}`); the app resolves names to ids on first load and saves them back.
Other uuid references are linked by Prompify's seed route (leave them null in sample rows).

---

## 4. Rules (all in the data provider, so they hold for every screen)

1. **Stock changes only through stock movements.** Stock in adds |quantity|, stock out removes
   |quantity|, an adjustment adds the signed quantity, a transfer changes nothing but the item's
   location (set to "Move to location").
2. **Stock never goes below zero:** a movement that would is refused ("Not enough stock: only 6 box of
   "Hex bolt M8x40" left.").
3. **Opening stock** entered when creating an item is booked as a "Stock in — Opening stock" movement.
4. **Purchase-order life cycle:** draft → ordered → received, or draft / ordered → cancelled, only
   through the header buttons. **Mark as received** books one "Stock in — Received PO-…" movement per
   line. Received and cancelled orders cannot be changed; received ones cannot be deleted.
5. **Totals:** a purchase order's total = Σ quantity × unit cost, recalculated on save; an empty
   reference becomes "PO-" + a number.
6. **Low stock:** an item is low when stock ≤ reorder level (red in lists, on the dashboard, in the
   item panel, the "To reorder" count).
7. **History is kept:** an item with movements or purchase-order lines, and a supplier, location or
   category still referenced, cannot be deleted (a message says why).

Messages are in `RULE_ERRORS` (providers/index.ts).

---

## 5. Files that make up the look and the wording

| File | Holds |
|---|---|
| src/theme.css | The look placeholders, rewritten by Prompify: colours ("R G B") for `:root, .light` and `.dark`, font, `--font-size-base`, `--heading-weight` (page titles), `--letter-spacing`, `--card-padding` (cards ×1.5), `--control-padding-x/y` (buttons h-9 / h-10, inputs, select triggers), `--radius`, `--radius-button`, `--radius-badge`, shadows. Default = shadcn-admin-kit's neutral look. |
| src/index.css | Tailwind 4 mapping (`@theme inline`): shadcn names (`secondary` = neutral fill, `accent` = hover), `sidebar` = the brand's second colour, `sidebar-accent` / `highlight` = the brand accent (active menu item, dashboard card circles), `highlight-strong`; base styles; the look tokens applied to the package by `data-slot` (button, input, textarea, select-trigger, card) and to page titles (`h2.text-2xl`). |
| src/prompify-settings.ts | `THEME_MODE` — the mode on the first visit (seeded into the package's theme store in main.tsx); the header switch changes it. |
| src/shadcn-tailwind.css | Keyframes copied from shadcn (read-only). |
| prompify-admin-kit (package) | Every component's markup and classes. Restyle only through index.css `data-slot` rules or `className` props — never edit the package. |
| src/config/app.ts | APP (name, currency, locale), UNITS, LOCATION_TYPES / DEFAULT_LOCATION_TYPE, PURCHASE_ORDERS (referencePrefix, reorderQuantity), DASHBOARD (list sizes), `formatMoney()`. |
| src/i18n/en.ts | Every word: resource names and field labels, dashboard, item panel, forms' help texts and placeholders, filters, statuses, movement / location types, PO actions and read-only notes, the rules' messages (`pos.rules`), the user name. |

---

## 6. Known limitations

1. **No login.** Anyone with the link can see and change everything; there are no roles.
2. **One location per item.** An item sits in one bin; splitting stock over several bins needs a
   stock-per-location table (recipe in Step 4).
3. **No batches / lots, serial numbers or expiry dates** (add as item fields if needed).
4. **No partial receipts:** "Mark as received" books all lines at once.
5. **No customer orders / dispatch** (only stock out movements).
6. **Changes by others appear after a reload** (data is loaded once into the browser).
7. **One currency** (APP.currency) for every amount.
8. **Outside Prompify** (no /env-config.js) the demo data in `providers/demoData.ts` is used and changes
   stay in memory.

---

## 7. Test checklist

Automated in `.bolt/test/flow-full.cjs` (31 checks) against the demo data: start the app with
`npx vite --port 5197`, then with `puppeteer-core` available run
`node .bolt/test/flow-full.cjs http://localhost:5197 <prefix>`; it ends with "all passed".

- [ ] Dashboard: stock value, to reorder, low stock (3), recent movements.
- [ ] Items: 6 listed; Create / Export fit on screen; the reorder toggle shows 3.
- [ ] Create an item with opening stock 5 → listed with 5 and a "+5 Opening stock" movement.
- [ ] Reorder from an item page opens the purchase-order form with the item filled in.
- [ ] Stock out larger than stock is refused (message, stock unchanged); stock out 2 → 6 to 4.
- [ ] Transfer moves the item to B-02-01, stock unchanged.
- [ ] Receive PO-1002: no status field, read-only afterwards, +20 stock; PO-1001 has no Delete;
      cancelling PO-1003 makes it read-only; a new PO is created as Draft with the right total.
- [ ] An item with history is not deleted; an item without history is.
- [ ] Categories: table with counts, no images; the edit page lists items; create works.
- [ ] Suppliers and locations: create works.
- [ ] A location holding items and a supplier in use are refused; an unused location is deleted.

**By hand:** the light / dark switch; Export downloads a CSV; bulk delete on a list.

**Build:** `npx tsc -p tsconfig.json --noEmit` and `npx vite build` pass.
