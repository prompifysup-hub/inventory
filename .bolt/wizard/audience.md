## team

The default: an internal tool for the people who run the warehouse. Nothing to switch (this template
has no audience setting).
- Wording for the team (src/i18n/en.ts): what they call items (materials, parts, products, SKUs),
  locations (bins, shelves, racks), movements (bookings, transactions).
- `CURRENT_USER` name: the team or the user's name (`pos.user` in en.ts).

## customers

The warehouse ships to customers (a wholesaler, a webshop's stockroom, a spare-parts depot). It is
still a staff tool — customers do not log in.
- Build recipe B (dispatch orders) in description.md so goods leave through customer orders, not
  loose "Stock out" movements; add a "Customers" resource if the description names customers.
- If customers should see what is in stock, build recipe G (a read-only availability page) — and say
  in your reply that anyone with its link can see it, since there is no login.
- Mention in your reply: there is no login, so anyone with the app's link can see and change stock.

## both

Staff use it, and some information is shared with customers (e.g. a trade counter or a parts depot
that publishes availability).
- Team wording as in `team`; recipe B (dispatch orders) for outgoing goods; recipe G (read-only
  availability page) if customers should check stock.
- Same limitation to mention: no login — anyone with the app's link can see and change stock.
