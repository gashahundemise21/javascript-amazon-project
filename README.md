# Commerce

A storefront in plain HTML, CSS and JavaScript modules, with no build step or dependencies.

## Run it

```sh
npm start    # then open http://localhost:5500 (uses Python 3)
npm test     # cart, delivery, order and catalogue tests (Node 20 or later)
```

Opening the files directly will not work, because browsers only load modules from a web server.

## What it does

- Browse, search, filter by category and sort. The URL keeps your view.
- Pick colours and sizes, with a cart drawer on every page.
- Choose delivery per item, with live totals and tax at checkout.
- Place orders, buy items again and track packages.

This is a demo: there is no server and no payment. The cart, address and orders are stored in the browser's `localStorage`, and tracking progress is estimated from dates.

## Layout

- `data/`: products, catalogue helpers, cart, delivery options and orders
- `scripts/`: one file per page, plus shared code in `scripts/utils/`
- `styles/main.css`: all styling
- `tests/`: unit tests
