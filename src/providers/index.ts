/*
 * Connects the app to Prompify's database.
 *
 * All screens use a standard ra-core data provider. Underneath, an in-browser FakeRest database
 * (filters, sorting, search, references) is filled from the Prompify tables in TABLES on start-up,
 * and every create / update / delete is written to Prompify first and then applied in the browser.
 * Outside Prompify (no /env-config.js) the demo data in ./demoData.ts is used instead.
 *
 * Inventory rules live in the lifecycle callbacks at the bottom:
 * - a stock movement changes its product's stock;
 * - marking a purchase order "received" books its items in;
 * - a "transfer" movement moves its item to another location (stock unchanged);
 * - products get `low_stock` (stock at or below reorder_level) for filters and badges.
 */
import { withLifecycleCallbacks, type DataProvider, type Identifier } from "ra-core";
import fakeRestDataProvider from "ra-data-fakerest";
import { isConnected, prompifyTable } from "./api";
import { i18nProvider } from "../i18nProvider";
import { PURCHASE_ORDERS } from "../config/app";

/** Tables stored in Prompify. Add a table here when you add a resource. */
export const TABLES = [
  "categories",
  "suppliers",
  "locations",
  "products",
  "purchase_orders",
  "stock_movements",
] as const;

/** Field names that differ from their column name ({ table: { field: column } }). */
const RENAMED: Record<string, Record<string, string>> = {};

const NUMBER_FIELDS = ["cost", "stock", "reorder_level", "quantity", "total", "unit_cost"];

const toNumber = (value: unknown) => (value === null || value === undefined || value === "" ? value : Number(value));
const list = (value: unknown): any[] => (Array.isArray(value) ? value : []);
const round = (n: number) => Math.round(n * 100) / 100;

function fromRow(table: string, row: Record<string, any>) {
  const item: Record<string, any> = { ...row };
  for (const [field, column] of Object.entries(RENAMED[table] || {})) {
    item[field] = row[column];
    delete item[column];
  }
  for (const field of NUMBER_FIELDS) if (field in item) item[field] = toNumber(item[field]);
  return item;
}

function toColumns(table: string, data: Record<string, any>) {
  const row: Record<string, any> = { ...data };
  for (const [field, column] of Object.entries(RENAMED[table] || {})) {
    if (field in row) {
      row[column] = row[field];
      delete row[field];
    }
  }
  return row;
}

/**
 * Fill derived fields and resolve names used in sample rows: basket / purchase-order items may
 * name their product ({ "product": "Cat Nose", "quantity": 2 }) instead of using its id.
 * Resolved ids are saved back once.
 */
async function prepare(db: Record<string, any[]>) {
  const byReference = new Map(db.products.map((p) => [String(p.reference).toLowerCase(), p.id]));
  const resolveItems = (items: unknown) =>
    list(items).map((item) => {
      const product_id = item.product_id ?? byReference.get(String(item.product ?? "").toLowerCase());
      const { product: _name, ...rest } = item;
      return { ...rest, product_id, quantity: Number(rest.quantity ?? 1) };
    });
  const saves: Promise<unknown>[] = [];

  db.products = db.products.map((p) => ({
    ...p,
    stock: p.stock ?? 0,
    reorder_level: p.reorder_level ?? 0,
    low_stock: Number(p.stock ?? 0) <= Number(p.reorder_level ?? 0),
  }));
  const productById = new Map(db.products.map((p) => [p.id, p]));


  db.purchase_orders = db.purchase_orders.map((po) => {
    const items = resolveItems(po.items).map((i) => ({ ...i, unit_cost: Number(i.unit_cost ?? productById.get(i.product_id)?.cost ?? 0) }));
    const changed = JSON.stringify(items) !== JSON.stringify(list(po.items));
    if (changed && live()) saves.push(prompifyTable.update("purchase_orders", po.id, { items }).catch(() => null));
    return { ...po, items, status: po.status || "draft", total: po.total ?? round(items.reduce((t, i) => t + i.quantity * i.unit_cost, 0)) };
  });


  db.stock_movements = db.stock_movements.map((m) => ({ ...m, date: m.date ?? m.created_at }));
  await Promise.all(saves);
  return db;
}

async function loadFromPrompify() {
  const tables = await Promise.all(TABLES.map(async (t) => [t, (await prompifyTable.list(t)).map((r) => fromRow(t, r))] as const));
  return prepare(Object.fromEntries(tables) as Record<string, any[]>);
}

/*
 * The app must always open. If Prompify's tables cannot be loaded (not set up yet, network,
 * expired token), it uses the demo data for this visit and keeps changes in the browser only,
 * instead of every screen showing an error.
 */
let offline = false;
const live = () => isConnected() && !offline;

/** Mirror every write of the in-browser database to Prompify. */
function withPrompifySync(base: DataProvider): DataProvider {
  const synced = (resource: string) => live() && (TABLES as readonly string[]).includes(resource);
  return {
    ...base,
    async create(resource, params) {
      if (!synced(resource)) return base.create(resource, params);
      const row = await prompifyTable.create(resource, toColumns(resource, params.data));
      return base.create(resource, { ...params, data: { ...params.data, id: row.id, created_at: row.created_at } });
    },
    async update(resource, params) {
      if (synced(resource)) await prompifyTable.update(resource, params.id, toColumns(resource, params.data));
      return base.update(resource, params);
    },
    async updateMany(resource, params) {
      if (synced(resource)) await Promise.all(params.ids.map((id) => prompifyTable.update(resource, id, toColumns(resource, params.data))));
      return base.updateMany(resource, params);
    },
    async delete(resource, params) {
      if (synced(resource)) await prompifyTable.remove(resource, params.id);
      return base.delete(resource, params);
    },
    async deleteMany(resource, params) {
      if (synced(resource)) await Promise.all(params.ids.map((id) => prompifyTable.remove(resource, id)));
      return base.deleteMany(resource, params);
    },
  };
}

const numbers = (data: Record<string, any>) => {
  const out = { ...data };
  for (const field of NUMBER_FIELDS) if (field in out) out[field] = toNumber(out[field]);
  return out;
};

/** Messages shown when a rule refuses a change (wording in src/i18n/en.ts, pos.rules). */
const t = (key: string, options?: Record<string, unknown>) => i18nProvider.translate(`pos.rules.${key}`, options);
export const RULE_ERRORS = {
  notEnoughStock: (name: string, stock: number, unit: string) => t("not_enough_stock", { name, stock, unit }),
  productInUse: (name: string) => t("product_in_use", { name }),
  poLocked: (status: string) =>
    t("po_locked", { status: i18nProvider.translate(`resources.purchase_orders.statuses.${status}`).toLowerCase() }),
  poReceivedDelete: () => t("po_received_delete"),
  inUse: (name: string, uses: [string, number][]) =>
    t("in_use", { name, uses: uses.map(([table, n]) => t(`uses.${table}`, { smart_count: n })).join(t("and")) }),
  openingStock: () => t("opening_stock"),
  receivedReason: (reference: string) => i18nProvider.translate("pos.purchase_orders.received_reason", { reference }),
};

function build(db: Record<string, any[]>): DataProvider {
  const base = withPrompifySync(fakeRestDataProvider(db, false, 0));
  let previousStatus: Record<string, string | undefined> = {};

  /** Suppliers, locations and categories still referenced by other records cannot be deleted. */
  const REFERENCES: Record<string, { label: (r: any) => string; refs: [string, string][] }> = {
    suppliers: { label: (r) => r.name, refs: [["products", "supplier_id"], ["purchase_orders", "supplier_id"]] },
    locations: { label: (r) => r.code, refs: [["products", "location_id"], ["stock_movements", "to_location_id"]] },
    categories: { label: (r) => r.name, refs: [["products", "category_id"]] },
  };
  const assertNotReferenced = async (resource: string, id: Identifier) => {
    const config = REFERENCES[resource];
    const { data: record } = await base.getOne(resource, { id });
    const uses: [string, number][] = [];
    for (const [table, field] of config.refs) {
      const { total } = await base.getList(table, { filter: { [field]: id }, pagination: { page: 1, perPage: 1 }, sort: { field: "id", order: "ASC" } });
      if (total) uses.push([table, total]);
    }
    if (uses.length) throw new Error(RULE_ERRORS.inUse(config.label(record), uses));
  };
  const referenceGuards = Object.keys(REFERENCES).map((resource) => ({
    resource,
    beforeDelete: async (params: any) => {
      await assertNotReferenced(resource, params.id);
      return params;
    },
    beforeDeleteMany: async (params: any) => {
      for (const id of params.ids) await assertNotReferenced(resource, id);
      return params;
    },
  }));

  // Opening stock on a new item is booked as a "Stock in" movement, so it appears in the history.
  let openingStock = 0;

  /** Items with movements or purchase-order lines keep their history: refuse to delete them. */
  const assertProductUnused = async (id: Identifier) => {
    const { data: product } = await base.getOne("products", { id });
    const { total } = await base.getList("stock_movements", {
      filter: { product_id: id },
      pagination: { page: 1, perPage: 1 },
      sort: { field: "id", order: "ASC" },
    });
    const { data: orders } = await base.getList("purchase_orders", {
      filter: {},
      pagination: { page: 1, perPage: 10000 },
      sort: { field: "id", order: "ASC" },
    });
    const onOrder = orders.some((po) => list(po.items).some((i) => i.product_id === id));
    if ((total ?? 0) > 0 || onOrder) throw new Error(RULE_ERRORS.productInUse(product.reference));
  };

  // Callbacks receive the plain provider; writes made by the inventory rules use `provider`
  // (declared below, with the rules) so that they trigger the rules too.
  // eslint-disable-next-line prefer-const
  let provider: DataProvider;
  provider = withLifecycleCallbacks(base, [
    ...referenceGuards,
    {
      resource: "products",
      beforeSave: async (data: any, dp: DataProvider) => {
        const values = numbers(data);
        let previous: any = {};
        if (data.id !== undefined && (values.stock === undefined || values.reorder_level === undefined)) {
          previous = (await dp.getOne("products", { id: data.id })).data;
        }
        const stock = Number(values.stock ?? previous.stock ?? 0);
        const reorder = Number(values.reorder_level ?? previous.reorder_level ?? 0);
        return { ...values, low_stock: stock <= reorder };
      },
      beforeCreate: async (params: any) => {
        openingStock = Number(params.data.stock || 0);
        return { ...params, data: { ...params.data, stock: 0 } };
      },
      afterCreate: async (result: any) => {
        const quantity = openingStock;
        openingStock = 0;
        if (quantity > 0) {
          await provider.create("stock_movements", {
            data: { product_id: result.data.id, type: "in", quantity, reason: RULE_ERRORS.openingStock() },
          });
          const { data } = await provider.getOne("products", { id: result.data.id });
          return { ...result, data };
        }
        return result;
      },
      beforeDelete: async (params: any) => {
        await assertProductUnused(params.id);
        return params;
      },
      beforeDeleteMany: async (params: any) => {
        for (const id of params.ids) await assertProductUnused(id);
        return params;
      },
    },
    {
      resource: "stock_movements",
      beforeCreate: async (params: any) => {
        const data = numbers(params.data);
        const amount = Math.abs(Number(data.quantity) || 0);
        const quantity =
          data.type === "out" ? -amount : data.type === "in" ? amount : data.type === "transfer" ? 0 : Number(data.quantity) || 0;
        if (quantity < 0) {
          const { data: product } = await base.getOne("products", { id: data.product_id });
          const stock = Number(product.stock || 0);
          if (stock + quantity < 0) throw new Error(RULE_ERRORS.notEnoughStock(product.reference, stock, product.unit ?? ""));
        }
        return { ...params, data: { ...data, quantity, date: data.date || new Date().toISOString() } };
      },
      afterCreate: async (result: any) => {
        if (result.data.type === "transfer" && result.data.to_location_id != null) {
          const { data: product } = await provider.getOne("products", { id: result.data.product_id });
          await provider.update("products", { id: product.id, data: { location_id: result.data.to_location_id }, previousData: product });
        }
        await changeStock(provider, result.data.product_id, result.data.quantity);
        return result;
      },
    },
    {
      resource: "purchase_orders",
      // Partial updates (e.g. only { status }) must not touch the items.
      beforeSave: async (data: any) => {
        if (!("items" in data)) return data;
        const items = list(data.items).map((i) => ({ ...i, quantity: Number(i.quantity) || 0, unit_cost: Number(i.unit_cost) || 0 }));
        return { ...data, items, total: round(items.reduce((t, i) => t + i.quantity * i.unit_cost, 0)) };
      },
      beforeCreate: async (params: any) => ({
        ...params,
        data: {
          ...params.data,
          reference: params.data.reference || `${PURCHASE_ORDERS.referencePrefix}${Date.now().toString().slice(-6)}`,
          status: params.data.status || "draft",
          date: params.data.date || new Date().toISOString(),
        },
      }),
      // Received and cancelled orders are final: their items are booked (or never will be).
      beforeUpdate: async (params: any) => {
        const { data: current } = await base.getOne("purchase_orders", { id: params.id });
        if (current.status === "received" || current.status === "cancelled") throw new Error(RULE_ERRORS.poLocked(current.status));
        previousStatus = { ...previousStatus, [`po-${params.id}`]: current.status };
        return params;
      },
      beforeDelete: async (params: any) => {
        const { data: current } = await base.getOne("purchase_orders", { id: params.id });
        if (current.status === "received") throw new Error(RULE_ERRORS.poReceivedDelete());
        return params;
      },
      afterUpdate: async (result: any) => {
        const before = previousStatus[`po-${result.data.id}`];
        if (result.data.status === "received" && before !== "received") {
          for (const item of list(result.data.items)) {
            if (item.product_id === undefined || item.product_id === null) continue;
            await provider.create("stock_movements", {
              data: { product_id: item.product_id, type: "in", quantity: item.quantity, reason: RULE_ERRORS.receivedReason(result.data.reference), reference: result.data.reference },
            });
          }
        }
        return result;
      },
    },
  ]);
  return provider;
}

async function changeStock(dp: DataProvider, productId: Identifier, delta: number) {
  if (productId === undefined || productId === null || !delta) return;
  const { data: product } = await dp.getOne("products", { id: productId });
  await dp.update("products", { id: productId, data: { stock: Number(product.stock || 0) + delta }, previousData: product });
}

/** The provider must exist synchronously; every call waits for the initial load. */
// The demo data (and its generator) is only downloaded when the app runs outside Prompify.
const loadDemo = () => import("./demoData").then(({ createDemoData }) => prepare(createDemoData()));
const ready: Promise<DataProvider> = (
  isConnected()
    ? loadFromPrompify().catch((error) => {
        console.warn("[warehouse] Prompify data could not be loaded, showing demo data instead:", error);
        offline = true;
        return loadDemo();
      })
    : loadDemo()
).then(build);

export const dataProvider = new Proxy({} as DataProvider, {
  get(_target, method: string) {
    if (method === "then") return undefined;
    return (...args: unknown[]) => ready.then((provider) => (provider as any)[method](...args));
  },
});
