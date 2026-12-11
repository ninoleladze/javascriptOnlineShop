# PinkShop 🛍️

An online shop for laptops and phones, built with plain JavaScript, Bootstrap 4 and the public [EverREST API](https://everrest.educata.dev).

## Features

- **Catalogue**: every product from the API, with server-side pagination (12 per page)
- **Search, filters and sort**: keyword search (live from the header), category, brand, price range and minimum rating, sorted by rating, price or release date. Filters show as removable chips and are kept in the URL, so a filtered view can be shared or bookmarked.
- **Product page**: image gallery, discount and savings, stock status, warranty and release date, quantity limited to stock, share button, star rating (sent to the API) and related products
- **Cart**: quantity controls, remove and clear, promo code `PINK10` (10% off), and separate totals for USD and GEL prices. It is saved in `localStorage` and stays in sync across tabs.
- **Wishlist**: save products with the heart button
- **Accounts**: register and log in against the API, with clear error messages and a user menu
- **Design**: light and dark themes (follows the system setting, with a toggle in the header), deal-of-the-day countdown, shop-by-brand strip and category cards
- **Polish**: skeleton loaders, toasts, empty and error states with retry, responsive mobile layout, keyboard and screen-reader friendly, `prefers-reduced-motion` support

## Run locally

No build step is needed. Serve the folder with any static server, for example:

```bash
npx serve .
# or
python -m http.server 8000
```

Then open `http://localhost:8000` (or the port shown).

## Project structure

```
index.html            Home: hero, categories, catalogue
product-details.html  Product page (?id=<productId>)
cart.html             Cart and checkout
wishlist.html         Saved products
css/style.css         All styles
js/utils.js           Helpers: escaping, formatting, toasts, product card
js/api.js             EverREST API client
js/store.js           Cart and wishlist (localStorage)
js/layout.js          Shared header, footer, login and register modals
js/home.js            Catalogue page logic
js/product.js         Product page logic
js/cart.js            Cart page logic
js/wishlist.js        Wishlist page logic
```

## Notes

- Checkout is a demo: it confirms the order and empties the cart, but takes no payment.
- Rating a product needs an account with a verified email (an EverREST rule).
