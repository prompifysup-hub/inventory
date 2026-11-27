import type { TranslationMessages } from "ra-core";
import englishMessages from "ra-language-english";

/*
 * WORDING — every word the app shows. Field labels come from resources.<table>.fields.<column>; the
 * sidebar and page titles from resources.<table>.name ("Singular |||| Plural"). Rename things here
 * (e.g. "Item |||| Items" → "Material |||| Materials"); the screens and the data rules' messages
 * (pos.rules) read from this file. Settings (currency, units, numbering) are in src/config/app.ts.
 */
const customEnglishMessages: TranslationMessages = {
  ...englishMessages,
  pos: {
    theme: {
      name: "Theme",
      light: "Light",
      dark: "Dark",
    },
    dashboard: {
      low_stock: "Low stock",
      all_low_stock: "See all low-stock items",
      stock_value: "Stock value",
      to_reorder: "To reorder",
      recent_movements: "Recent stock movements",
      all_movements: "See all movements",
      no_low_stock: "Everything is above its reorder level.",
      no_movements: "No stock movements yet.",
      reorder_level_short: "reorder level %{level}",
      welcome: {
        title: "Welcome back",
        subtitle:
          "Track items by SKU and material ID, where they are stored, and every stock movement in, out and between locations. Items at or below their reorder level are flagged.",
        ra_button: "Add an item",
        demo_button: "New purchase order",
      },
    },
    user: "Warehouse team",
    search: "Search",
    products: {
      search: "Search item, SKU or material ID",
      filter_category: "Category",
      filter_location: "Location",
      reorder_level_help: "Flagged as low stock at or below this number",
      opening_stock_help: "Opening stock (booked as a stock-in movement)",
      panel: {
        adjust: "Adjust stock",
        reorder: "Reorder",
        reorder_level: "Reorder level %{level}",
        low: "Low stock",
        supplier: "Supplier:",
        no_movements: "No stock movements yet.",
      },
    },
    stock_movements: {
      create_title: "Adjust stock",
      quantity_help: "Stock in / out: how many. Adjustment: negative removes. Transfer: ignored (the item moves).",
      reason_placeholder: "e.g. Stock count, damaged, returned by customer",
      reference_placeholder: "Optional: order or document number",
      filter_product: "Filter by item",
      all_types: "All types",
      to: "To",
    },
    purchase_orders: {
      reference_help: "Leave empty to number it automatically",
      filter_supplier: "Filter by supplier",
      all_statuses: "All statuses",
      line_item: "Item",
      received_reason: "Received %{reference}",
    },
    suppliers: {
      search: "Search suppliers",
      no_items: "No items from this supplier yet.",
      no_orders: "No purchase orders yet.",
    },
    locations: {
      code_help: "e.g. A-01-03 (aisle-rack-shelf)",
    },
    rules: {
      not_enough_stock: 'Not enough stock: only %{stock} %{unit} of "%{name}" left.',
      product_in_use: "\"%{name}\" has stock movements or purchase orders, so it can't be deleted. Set its stock to 0 instead.",
      po_locked: "This purchase order is %{status} and can't be changed any more.",
      po_received_delete: "A received purchase order can't be deleted: its items are already in stock.",
      in_use: '"%{name}" is still used by %{uses}. Change or move those first.',
      and: " and ",
      uses: {
        products: "%{smart_count} item |||| %{smart_count} items",
        purchase_orders: "%{smart_count} purchase order |||| %{smart_count} purchase orders",
        stock_movements: "%{smart_count} stock movement |||| %{smart_count} stock movements",
      },
      opening_stock: "Opening stock",
    },
  },
  resources: {
    products: {
      name: "Item |||| Items",
      fields: {
        sku: "SKU",
        material_id: "Material ID",
        reference: "Reference",
        unit: "Unit",
        category_id: "Category",
        location_id: "Location",
        supplier_id: "Supplier",
        cost: "Unit cost",
        stock: "Stock",
        reorder_level: "Reorder level",
        low_stock: "Low stock",
        description: "Description",
      },
      tabs: {
        stock_history: "Stock history",
      },
      filters: {
        below_reorder: "At or below reorder level",
      },
      notifications: {
        created: "Item created |||| %{smart_count} items created",
        updated: "Item updated |||| %{smart_count} items updated",
        deleted: "Item deleted |||| %{smart_count} items deleted",
      },
    },
    locations: {
      name: "Location |||| Locations",
      fields: { code: "Code", warehouse: "Warehouse", zone: "Zone", location_type: "Type", notes: "Notes" },
      types: { storage: "Storage", receiving: "Receiving", shipping: "Shipping", quarantine: "Quarantine" },
    },
    suppliers: {
      name: "Supplier |||| Suppliers",
      fields: {
        name: "Name",
        contact_name: "Contact",
        email: "Email",
        phone: "Phone",
        address: "Address",
        city: "City",
        country: "Country",
        notes: "Notes",
      },
    },
    stock_movements: {
      name: "Stock movement |||| Stock movements",
      fields: {
        date: "Date",
        product_id: "Item",
        type: "Type",
        quantity: "Quantity",
        to_location_id: "Move to location",
        reason: "Reason",
        reference: "Reference",
      },
      types: {
        in: "Stock in",
        out: "Stock out",
        adjustment: "Adjustment",
        transfer: "Transfer",
      },
    },
    purchase_orders: {
      name: "Purchase order |||| Purchase orders",
      fields: {
        reference: "Reference",
        supplier_id: "Supplier",
        date: "Order date",
        expected_date: "Expected",
        status: "Status",
        items: "Items",
        total: "Total",
        notes: "Notes",
        quantity: "Quantity",
        unit_cost: "Unit cost",
      },
      locked_received: "Received: these items are in stock. A received order can't be changed or deleted.",
      locked_cancelled: "Cancelled: this order can't be changed. Create a new purchase order if needed.",
      statuses: {
        draft: "Draft",
        ordered: "Ordered",
        received: "Received",
        cancelled: "Cancelled",
      },
      actions: {
        mark_ordered: "Mark as ordered",
        mark_received: "Mark as received",
        ordered: "Purchase order marked as ordered",
        received: "Received: stock updated",
        cancel: "Cancel order",
        cancel_confirm: "Cancel this purchase order? It can't be reopened.",
        cancelled: "Purchase order cancelled",
      },
    },
    categories: {
      name: "Category |||| Categories",
      empty: "No items in this category yet.",
      fields: {
        name: "Name",
      },
      notifications: {
        created: "Category created |||| %{smart_count} categories created",
        updated: "Category updated |||| %{smart_count} categories updated",
        deleted: "Category deleted |||| %{smart_count} categories deleted",
      },
    },
  },
};

export default customEnglishMessages;
