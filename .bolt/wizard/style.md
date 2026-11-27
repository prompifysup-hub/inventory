## all-styles

The chosen style's numbers are ALREADY applied by Prompify: `THEME_MODE` and, in `src/theme.css`,
the font, base text size (every rem size scales with it), heading weight (page titles), letter
spacing, card padding, button / input padding and height, corner radius, button shape, badge shape
and shadows. `src/index.css` already applies them to the components. Do not edit those values.

Your job is what variables cannot express: the character of the style. The components (sidebar,
lists, tables, forms, buttons, dialogs) live in the package `prompify-admin-kit` in `node_modules` —
never edit it. Restyle in this order and stop when the app clearly feels like the style:
1. **`data-slot` rules in `src/index.css`** (after the existing ones, unlayered so they win). The
   package's slots: `button`, `input`, `textarea`, `select-trigger`, `select-content`, `card`,
   `table-container`, `table`, `table-header`, `table-head`, `table-row`, `table-cell`,
   `dialog-content`, `popover-content`, `dropdown-menu-content`, `breadcrumb`, `pagination-link`,
   `tabs-list`, `sidebar-inner` (the sidebar panel), `sidebar-menu-item`; the sidebar's menu buttons
   are `[data-sidebar="menu-button"]` (active one: `[data-active]`). Badges have no slot — style them
   where the template renders them (`StockMovementTypeBadge`, `PurchaseOrderStatusBadge`, via
   `className`). Use theme variables only (`rgb(var(--primary))`, `var(--radius)`…).
2. **`className` on the template's own screens** (src/dashboard, src/products/InventoryAside.tsx,
   src/purchase-orders/PurchaseOrderEdit.tsx summary, src/categories/CategoryEdit.tsx, the list
   `actions`): spacing, borders, emphasis.
3. **The dashboard** (`src/dashboard/*`): card layout, the welcome card, the KPI cards' circles.

Keep: every screen, button and rule, the data provider, the labels in src/i18n/en.ts, the package's
components (no other UI library, no copies of the package's components). Read-only: `src/lib/**`,
`src/providers/api.ts`, `src/providers/demoData.ts`, `src/shadcn-tailwind.css`.

Current look (for orientation):
- Sidebar: a floating panel (`bg-sidebar`, rounded, border), menu items with icons, active item
  `bg-sidebar-accent`.
- Header: breadcrumbs, light / dark switch, refresh, avatar.
- Page titles `h2.text-2xl` bold; lists = a filter row + a bordered table with sticky header, row
  hover; pagination below.
- Buttons `rounded-md` 36px; outline buttons for list actions; inputs 36px with a border.
- Cards `rounded-xl ring-1 ring-foreground/10`; dashboard KPI cards with a big circle behind the icon.

## apple

Calm, airy, premium.
- Sidebar: no border, `rgb(var(--secondary))` with a subtle blur (`backdrop-filter: blur(20px)`),
  menu items `border-radius: 10px`, more vertical space (`padding-block: 0.6rem`).
- Tables: no outer border, rows 52px, header in `text-muted-foreground` small caps
  (`font-size: 0.75rem; letter-spacing: 0.04em; text-transform: uppercase`), hairline row dividers.
- Cards: no ring, `box-shadow: var(--shadow-card)`, `border-radius: 18px`.
- Inputs: `background: rgb(var(--muted)); border-color: transparent; border-radius: 12px`, focus ring
  `0 0 0 4px rgb(var(--primary) / 0.2)`.
- Dialogs `border-radius: 20px`. Page titles `font-size: 1.75rem; letter-spacing: -0.02em`.

## airbnb

Warm, friendly, rounded.
- Cards `border-radius: 16px` with the layered shadow (already set); KPI cards lift on hover
  (`transition: transform .15s; transform: translateY(-1px)`).
- Buttons: primary `font-weight: 600`; outline buttons `border-color: rgb(var(--foreground) / 0.2)`,
  hover `border-color: rgb(var(--foreground))`.
- Sidebar menu items pill-shaped (`border-radius: 999px`).
- Tables: rows 48px, rounded table container (`border-radius: 16px; overflow: hidden`).
- Inputs: visible 1px border, focus `border-color: rgb(var(--foreground))`.

## stripe

Precise, refined, trustworthy.
- Tables: hairline borders, header `background: rgb(var(--muted))`, numbers right-aligned with
  `font-variant-numeric: tabular-nums` (stock, quantities, totals).
- Buttons: primary with `box-shadow: 0 1px 2px rgb(0 0 0 / 0.12)`; outline on `rgb(var(--card))`.
- Cards: `border: 1px solid rgb(var(--border)); box-shadow: var(--shadow-card)`, radius as set.
- Inputs: focus `box-shadow: 0 0 0 3px rgb(var(--primary) / 0.2)`.

## notion

Quiet, document-like.
- No shadows: cards `box-shadow: none; border: 1px solid rgb(var(--border))`.
- Sidebar: `rgb(var(--secondary))` with no border or rounding (flush to the edge), small text
  (0.875rem), active item `rgb(var(--accent))`.
- Tables: no outer border, row dividers only, rows 40px.
- Buttons: outline → ghost (transparent, hover `rgb(var(--muted))`); primary small and solid.

## linear

Dense, precise, dark.
- Everything one step denser: rows 36px, sidebar items `padding-block: 0.3rem`, page titles 1.25rem.
- Sidebar flush, `border-right: 1px solid rgb(var(--border))`, no rounding.
- Cards: `border: 1px solid rgb(var(--border)); box-shadow: none`.
- Buttons in list headers smaller (`min-height: 1.75rem`); outline
  `background: rgb(var(--foreground) / 0.04)`.
- Badges: small, `font-weight: 500`, square-ish (`border-radius: 4px`).

## figma

Playful and bold.
- Buttons pill (already); outline `border: 2px solid rgb(var(--foreground))`.
- KPI cards: the circle in `rgb(var(--accent))` larger, cards `border-radius: 24px`.
- Sidebar items pill-shaped; active item `rgb(var(--accent))` with `font-weight: 600`.
- Badges pill-shaped, `font-weight: 600`.

## spotify

Bold, dense, dark.
- Tables: no borders, rows `rgb(var(--card))` on hover brighten (`filter: brightness(1.15)`).
- Page titles `font-weight: 800; font-size: 2rem`.
- Buttons pill (already), primary `font-weight: 700`.
- Sidebar flush, black-ish (`rgb(var(--secondary))`), active item bold.

## framer

Cinematic, dark, motion-forward.
- Cards and dialogs `border-radius: 16px; border: 1px solid rgb(var(--border))`.
- Buttons pill (already); outline frosted (`background: rgb(var(--foreground) / 0.08); backdrop-filter: blur(8px)`).
- Motion: cards and table rows `transition: transform .2s, background .2s`; KPI cards
  `transform: scale(1.01)` on hover (CSS only).
- Page titles `letter-spacing: -0.02em; font-size: 1.75rem`.

## raycast

A precision instrument.
- Cards and dialogs: `border: 1px solid rgb(var(--border))` with the inset highlight shadow (already set).
- Badges and the SKU column as keyboard keys: `border: 1px solid rgb(var(--border)); background:
  rgb(var(--muted)); border-radius: 6px; font-weight: 500`.
- Buttons: hover `opacity: .85`. Compact rows (40px).

## supabase

A developer tool.
- Cards and tables `border-radius: 6px; border: 1px solid rgb(var(--border)); box-shadow: none`.
- SKU, material ID, quantities, totals and dates in `font-family: ui-monospace, monospace;
  font-size: 0.8125rem`.
- Active menu item: `border: 1px solid rgb(var(--primary) / 0.4); background: rgb(var(--primary) / 0.1);
  color: rgb(var(--primary))`.
- Buttons: primary pill (already); outline pill with a 1px border.
