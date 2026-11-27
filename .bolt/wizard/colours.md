## colours

The user's palette is ALREADY applied: Prompify rewrote `src/theme.css` from it (the chosen mode on
`:root`, the other mode in `.light` / `.dark`, used by the header's light / dark switch) and set
`THEME_MODE`. Do not edit that file's colour values and do not add colours anywhere else.

How the palette was mapped (for reference):

| Wizard colour | Theme variables → Tailwind classes | Where it shows in this app |
|---|---|---|
| Primary | `--primary` → `bg-primary` / `text-primary-foreground`, `text-primary`, `ring-ring` | The main actions only: Save, Create, Mark as received, the "Reorder" button, the "Stock in" and "Received" badges, links, focus rings |
| Secondary | `--secondary` → `bg-sidebar` / `text-sidebar-foreground`; also lightly tints page, cards, muted fills and borders | The sidebar (filled with the colour) |
| Accent | `--accent` → `bg-highlight` / `text-highlight-foreground` and the sidebar's `bg-sidebar-accent`; `--accent-strong` → `text-highlight-strong` | The active menu item, the round icon backgrounds of the dashboard's Stock value / To reorder cards; for highlights you add |
| (from the style) | `--foreground`, `--muted-foreground` | Main and secondary text |
| (fixed meaning) | `--success` (`text-success`), `--warning`, `--destructive` (`text-destructive`) | +n quantities (green), low stock and −n quantities (red), errors, Cancelled badges |

shadcn names keep their meaning: `bg-secondary` is the NEUTRAL button fill and `bg-accent` the subtle
hover — the brand colours are `sidebar` and `highlight`.

Rules:
- Balance the three colours: primary for the main action of each screen, the sidebar / section bands
  in the secondary colour, `highlight` for active states, counts, badges you add and one standout
  element per screen. Do not make everything primary.
- Use only theme classes (`bg-background`, `bg-card`, `bg-muted`, `border-border`, `text-foreground`,
  `text-muted-foreground`, the pairs above; opacity works: `bg-highlight/20`). Never raw Tailwind
  colours (`bg-slate-500`, `text-green-700`) or hex / rgb values.
- Text on a filled colour uses its pair: `bg-highlight` → `text-highlight-foreground`.
- If a genuinely new colour role is needed (rare), add a variable to EVERY colour block in
  `src/theme.css` and a `--color-…` line in the `@theme inline` block of `src/index.css`.
