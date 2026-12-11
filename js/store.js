/* Cart and wishlist, persisted in localStorage and synced across tabs. */
(function (Shop) {
  'use strict';

  const CART_KEY = 'pinkshop.cart';
  const WISH_KEY = 'pinkshop.wishlist';
  const PROMO_KEY = 'pinkshop.promo';

  const PROMO_CODES = { PINK10: 10 };

  function snapshot(p) {
    return {
      id: p.id,
      title: p.title,
      price: p.price,
      beforeDiscount: p.beforeDiscount,
      currency: p.currency,
      image: p.image,
      fallbackImage: p.fallbackImage,
      brand: p.brand,
      stock: p.stock,
      rating: p.rating,
      discount: p.discount,
    };
  }

  function emit(name) {
    window.dispatchEvent(new CustomEvent(name));
  }

  /* ---------- cart ---------- */
  const isValidItem = (i) => i && i.id && Number(i.quantity) > 0;

  const cart = {
    items() {
      const items = Shop.readJSON(CART_KEY, []);
      return Array.isArray(items) ? items.filter(isValidItem) : [];
    },
    save(items) {
      Shop.writeJSON(CART_KEY, items);
      emit('cart:change');
    },
    count() {
      return this.items().reduce((n, i) => n + Number(i.quantity), 0);
    },
    /** Adds a product; returns false (and warns) if stock would be exceeded. */
    add(product, quantity = 1) {
      const items = this.items();
      const existing = items.find((i) => i.id === product.id);
      const current = existing ? existing.quantity : 0;
      const max = product.stock > 0 ? product.stock : 0;
      if (max === 0) {
        Shop.toast('Sorry, this product is out of stock.', 'error');
        return false;
      }
      if (current + quantity > max) {
        Shop.toast(`Only ${max} in stock${current ? ` — you already have ${current} in your cart` : ''}.`, 'error');
        return false;
      }
      if (existing) existing.quantity += quantity;
      else items.push({ ...snapshot(product), quantity });
      this.save(items);
      return true;
    },
    setQuantity(id, quantity) {
      const items = this.items();
      const item = items.find((i) => i.id === id);
      if (!item) return;
      const max = item.stock > 0 ? item.stock : 99;
      item.quantity = Math.max(1, Math.min(max, Math.floor(Number(quantity)) || 1));
      this.save(items);
      return item.quantity;
    },
    remove(id) {
      this.save(this.items().filter((i) => i.id !== id));
    },
    clear() {
      this.save([]);
      localStorage.removeItem(PROMO_KEY);
    },
    promo() {
      const code = localStorage.getItem(PROMO_KEY);
      return code && PROMO_CODES[code] ? { code, percent: PROMO_CODES[code] } : null;
    },
    applyPromo(code) {
      code = String(code || '').trim().toUpperCase();
      if (!PROMO_CODES[code]) return false;
      localStorage.setItem(PROMO_KEY, code);
      emit('cart:change');
      return true;
    },
    removePromo() {
      localStorage.removeItem(PROMO_KEY);
      emit('cart:change');
    },
    /** Totals per currency (the API mixes USD and GEL prices, which must not be added together). */
    totals() {
      const promo = this.promo();
      const groups = new Map();
      this.items().forEach((i) => {
        const currency = i.currency || 'USD';
        const g = groups.get(currency) || { currency, subtotal: 0, savings: 0 };
        g.subtotal += i.price * i.quantity;
        g.savings += ((i.beforeDiscount || i.price) - i.price) * i.quantity;
        groups.set(currency, g);
      });
      const list = [...groups.values()].map((g) => {
        const promoDiscount = promo ? g.subtotal * (promo.percent / 100) : 0;
        return { ...g, promoDiscount, total: g.subtotal - promoDiscount };
      });
      return { groups: list, promo, shipping: 0 };
    },
  };

  /* ---------- wishlist ---------- */
  const wishlist = {
    items() {
      const items = Shop.readJSON(WISH_KEY, []);
      return Array.isArray(items) ? items.filter((i) => i && i.id) : [];
    },
    has(id) {
      return this.items().some((i) => i.id === id);
    },
    /** Returns true if the product is now in the wishlist. */
    toggle(product) {
      const items = this.items();
      const index = items.findIndex((i) => i.id === product.id);
      if (index >= 0) items.splice(index, 1);
      else items.unshift(snapshot(product));
      Shop.writeJSON(WISH_KEY, items);
      emit('wishlist:change');
      return index < 0;
    },
    remove(id) {
      Shop.writeJSON(WISH_KEY, this.items().filter((i) => i.id !== id));
      emit('wishlist:change');
    },
  };

  // Keep every open tab in sync.
  window.addEventListener('storage', (e) => {
    if (e.key === CART_KEY || e.key === PROMO_KEY) emit('cart:change');
    if (e.key === WISH_KEY) emit('wishlist:change');
  });

  Shop.cart = cart;
  Shop.wishlist = wishlist;
})(window.Shop = window.Shop || {});
