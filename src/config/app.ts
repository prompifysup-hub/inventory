/*
 * APP SETTINGS — the placeholders for this warehouse app. Every screen and the data rules read from
 * this file. Wording (labels, messages, help texts) is in src/i18n/en.ts; the look is in
 * src/theme.css.
 */

export const APP = {
  /** Shown in the sidebar and the browser tab. */
  name: 'Warehouse',
  /** ISO currency code for stock value, unit costs and order totals. */
  currency: 'USD',
  /** Number and date formatting; undefined = the visitor's browser setting. */
  locale: undefined as string | undefined,
};

/** Units an item can be counted in (the item form's Unit list). */
export const UNITS = ['pcs', 'box', 'pallet', 'kg', 'g', 'l', 'm', 'roll', 'set'];

/** Kinds of location (the location form's Type list); labels in en.ts locations.types. */
export const LOCATION_TYPES = ['storage', 'receiving', 'shipping', 'quarantine'];
export const DEFAULT_LOCATION_TYPE = 'storage';

export const PURCHASE_ORDERS = {
  /** Automatic references: PREFIX + number, e.g. PO-482913. */
  referencePrefix: 'PO-',
  /** Quantity filled in by the item page's "Reorder" button. */
  reorderQuantity: 10,
};

export const DASHBOARD = {
  /** How many items the "Low stock" card lists. */
  lowStockCount: 8,
  /** How many movements the "Recent stock movements" card lists. */
  recentMovementsCount: 6,
};

/** Money in the app's currency, e.g. "$1,327" (digits = decimals shown). */
export const formatMoney = (amount: number, digits = 2) =>
  Number(amount || 0).toLocaleString(APP.locale, {
    style: 'currency',
    currency: APP.currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
