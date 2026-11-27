## description

The user's description is the main spec. This warehouse app already works end to end (items, stock
movements, purchase orders, suppliers, locations, categories, dashboard, and the stock rules); adapt
it in the order below and change code only when a placeholder cannot express what the user asked for.

### 1. Read the description for these signals

| The user says… | Change |
|---|---|
| The business / warehouse name, what it stores | `APP.name` (src/config/app.ts), index.html `<title>`, `pos.dashboard.welcome` texts (src/i18n/en.ts) |
| Currency, country | `APP.currency` (ISO code, e.g. "EUR"), `APP.locale` (e.g. "de-DE") |
| What they call things (materials, parts, SKUs; bins, shelves; bookings) | `resources.<table>.name` and field labels in src/i18n/en.ts ("Item \|\|\|\| Items" → "Part \|\|\|\| Parts") |
| How they count (pieces, kg, litres, pallets, cartons) | `UNITS` |
| Their location scheme (warehouses, zones, aisle-rack-shelf, cold room, quarantine) | `LOCATION_TYPES`, `pos.locations.code_help`; sample `locations` rows |
| Purchase-order numbering ("PO-", "BEST-") | `PURCHASE_ORDERS.referencePrefix` |
| Extra item data (barcode, batch / lot, expiry, weight, dimensions, brand) | Recipe A |
| Customer orders, shipping, picking, dispatch | Recipe B |
| Stock takes / cycle counts / inventory counts | Recipe C |
| Deliveries arrive in parts | Recipe D |
| The same item in several bins | Recipe E |
| Expiry dates / batches to watch | Recipe A + F |
| Customers should see availability | Recipe G |
| A feature this template has (stock in / out, transfers, reorder levels, low-stock alerts, purchase orders, suppliers, export to CSV) | Nothing to build: adapt wording, config and sample data |

Sample data (the data action) must match the business: 3–5 categories, 2–4 suppliers, 6–12
locations in their scheme, 15–25 items with realistic SKUs / material IDs / units / costs (some at
or below their reorder level), 3–5 purchase orders in different statuses (lines name their item:
`{"product": "<item name>", "quantity": 20, "unit_cost": 0.4}`), 10–15 stock movements (history:
they do not need to add up to the items' stock, which is stored on the item).

### 2. Order of work
1. src/config/app.ts — name, currency, locale, units, location types, numbering.
2. src/i18n/en.ts — names first (resources.*.name), then field labels and texts.
3. The data action — tables (see the template instructions) and sample rows.
4. Only then code, for missing features, following the recipes.

### 3. Never change (the stable core)
- `src/providers/index.ts` as the only data path and the home of the rules (ADD tables to `TABLES`,
  ADD rules beside the existing ones); `api.ts`, `demoData.ts`, `src/lib/**`.
- The stock rules: stock changes only through stock movements; never below zero; opening stock is a
  movement; received / cancelled purchase orders are final; records with history or references
  cannot be deleted.
- The six tables and their columns (ADD columns / tables, never rename or remove).
- `node_modules/prompify-admin-kit` (restyle via index.css, see style.md); no other UI library.
- `src/theme.css` values and `src/prompify-settings.ts` (Prompify set them); no raw colours
  (colours.md); no wording in components (src/i18n/en.ts); amounts through `formatMoney()`.
- No login, sign-up or payments.

### 4. Recipes for missing features

New resources follow `src/locations/index.tsx` (small) or `src/suppliers/` (list + edit with a side
panel): a folder with List / Create / Edit using the package's `List`, `DataTable`, `SimpleForm`,
inputs; a `<Resource>` in App.tsx (its position = the sidebar order); the table in `TABLES`; labels
in `resources.<table>` in en.ts.

**A. Extra item fields** (barcode, lot, expiry_date, weight, dimensions…)
1. Column on `products` in the data action; field on `Product` in src/types.ts; label in
   `resources.products.fields`.
2. Input in `products/ProductInputs.tsx` (`TextInput`, `NumberInput`, `DateInput`); column in
   `products/ProductList.tsx` (hide on small screens: `className="hidden lg:table-cell"`); add
   numeric columns to `NUMBER_FIELDS` in providers/index.ts.
3. Barcode: the list's search box searches every field, so a USB scanner typing into it finds the
   item once the column exists. No camera scanning.

**B. Dispatch / customer orders** (goods out)
1. Tables `customers` (name, email, phone, address) and `sales_orders` (reference, customer_id,
   date, status draft / picked / shipped / cancelled, items jsonb `[{ product_id, quantity }]`,
   notes) — copy the purchase-order screens (`src/purchase-orders`) as `src/sales-orders`.
2. In providers/index.ts, a `sales_orders` callback like purchase orders: **Mark as shipped**
   creates one `type: "out"` movement per line (reason "Shipped <reference>") — the existing
   not-below-zero rule refuses it if stock is short (check all lines first and report which item is
   short); shipped / cancelled orders are final.
3. Dashboard: an "Orders to ship" card (status draft / picked).

**C. Stock takes**
1. Table `stock_counts` (reference, date, location_id, status open / applied, lines jsonb
   `[{ product_id, counted }]`).
2. Screen: pick a location → list its items with system stock and a "Counted" input.
3. **Apply**: for each line with counted ≠ stock, create an `adjustment` movement of
   (counted − stock), reason "Stock count <reference>"; then status applied (final).

**D. Partial receipts**
1. Add `received` to each purchase-order line and a status `partial`.
2. Replace "Mark as received" with **Receive…**: a dialog with a quantity per line (default = still
   open); create `in` movements for those quantities; status `received` when everything arrived,
   else `partial`. Keep received orders final.

**E. Stock per bin** (the same item in several locations) — a large change; say so in your reply.
Table `stock_levels` (product_id, location_id, quantity); movements get `from_location_id`; the
rules update stock_levels and keep `products.stock` as the sum; the item page lists its bins. Only
build this if the description clearly needs it.

**F. Expiry / batch alerts** — after recipe A: a dashboard card "Expiring soon" listing items whose
`expiry_date` is within N days (N in config), red when past.

**G. Read-only availability page for customers** (`/#/availability` or a separate route outside
the admin): item name, unit and "In stock / Low / Out" (never costs or suppliers). Mention that
anyone with the link can open it.

**H. Renaming** — en.ts and APP only; never edit wording inside components.

### 5. Before finishing
- Every new button, form and page works end to end (create, edit, delete, validation, empty state).
- New tables are in `TABLES` and the data action with valid sample rows; new numeric fields are in
  `NUMBER_FIELDS`.
- Stock still changes only through movements; the delete and final-status rules still hold.
- No raw colours, no wording in components, amounts via `formatMoney()`.
- Mention the limitations that apply: no login, one location per item (unless recipe E), no partial
  receipts (unless recipe D), changes by others appear after a reload.
