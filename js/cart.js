/* Cart page. */
(function (Shop) {
  'use strict';

  const { esc, formatPrice } = Shop;
  const root = document.getElementById('cart-root');

  function itemRow(item) {
    const url = `product-details.html?id=${encodeURIComponent(item.id)}`;
    const max = item.stock > 0 ? item.stock : 99;
    return `
      <li class="cart-item" data-id="${esc(item.id)}">
        <a href="${url}" class="cart-thumb" tabindex="-1" aria-hidden="true">
          <img src="${esc(item.image)}" data-fallback="${esc(item.fallbackImage || '')}" alt="" loading="lazy" referrerpolicy="no-referrer">
        </a>
        <div class="cart-info">
          <a href="${url}" class="cart-title">${esc(item.title)}</a>
          <div class="small text-muted">${esc(Shop.brandName(item.brand))}${item.stock ? ` · ${item.stock} in stock` : ''}</div>
          <div class="price-block mt-1">
            <span class="price">${formatPrice(item.price, item.currency)}</span>
            ${item.beforeDiscount > item.price ? `<s class="old-price">${formatPrice(item.beforeDiscount, item.currency)}</s>` : ''}
          </div>
        </div>
        <div class="qty qty-sm" role="group" aria-label="Quantity for ${esc(item.title)}">
          <button type="button" class="qty-btn" data-step="-1" aria-label="Decrease quantity" ${item.quantity <= 1 ? 'disabled' : ''}><i class="fas fa-minus" aria-hidden="true"></i></button>
          <input type="number" class="qty-input" value="${item.quantity}" min="1" max="${max}" aria-label="Quantity">
          <button type="button" class="qty-btn" data-step="1" aria-label="Increase quantity" ${item.quantity >= max ? 'disabled' : ''}><i class="fas fa-plus" aria-hidden="true"></i></button>
        </div>
        <div class="cart-line-total">${formatPrice(item.price * item.quantity, item.currency)}</div>
        <button type="button" class="cart-remove" data-remove aria-label="Remove ${esc(item.title)}"><i class="fas fa-trash-alt" aria-hidden="true"></i></button>
      </li>`;
  }

  /** Formats one field across currency groups, e.g. "$1,200.00 + GEL 7,200.00". */
  function money(groups, field, sign = '') {
    // Discount rows skip currencies with nothing to subtract.
    return groups
      .filter((g) => !sign || g[field] > 0)
      .map((g) => sign + formatPrice(g[field], g.currency))
      .join(' + ');
  }

  function summary() {
    const t = Shop.cart.totals();
    const g = t.groups;
    const savings = g.some((x) => x.savings > 0);
    return `
      <div class="summary-card">
        <h2 class="h5 mb-3">Order summary</h2>
        <div class="summary-row"><span>Subtotal</span><span>${money(g, 'subtotal')}</span></div>
        ${savings ? `<div class="summary-row text-success"><span>Discounts</span><span>${money(g, 'savings', '−')}</span></div>` : ''}
        ${t.promo ? `<div class="summary-row text-success"><span>Code ${esc(t.promo.code)} (−${t.promo.percent}%)
          <button type="button" class="link-btn" data-remove-promo aria-label="Remove promo code">remove</button></span><span>${money(g, 'promoDiscount', '−')}</span></div>` : ''}
        <div class="summary-row"><span>Shipping</span><span class="text-success">Free</span></div>
        <div class="summary-row summary-total"><span>Total</span><span>${money(g, 'total')}</span></div>
        ${g.length > 1 ? '<p class="small text-muted mb-0">Items are priced in different currencies, so they are totalled separately.</p>' : ''}
        ${t.promo ? '' : `
        <form id="promo-form" class="promo-form" novalidate>
          <label for="promo-input" class="sr-only">Promo code</label>
          <input id="promo-input" class="form-control" placeholder="Promo code" autocomplete="off">
          <button type="submit" class="btn btn-outline-pink">Apply</button>
        </form>`}
        <button type="button" id="checkout-btn" class="btn btn-pink btn-lg btn-block mt-3">
          <i class="fas fa-lock mr-2" aria-hidden="true"></i>Checkout
        </button>
        <p class="small text-muted text-center mt-3 mb-0"><i class="fas fa-shield-alt mr-1" aria-hidden="true"></i>Secure checkout · 30-day returns</p>
      </div>`;
  }

  function render() {
    const items = Shop.cart.items();
    if (!items.length) {
      root.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-shopping-cart" aria-hidden="true"></i>
          <h2 class="h3">Your cart is empty</h2>
          <p>Looks like you haven't added anything yet.</p>
          <a href="index.html#products-section" class="btn btn-pink">Start shopping</a>
          ${Shop.wishlist.items().length ? '<a href="wishlist.html" class="btn btn-outline-pink ml-2">View wishlist</a>' : ''}
        </div>`;
      return;
    }
    const count = Shop.cart.count();
    root.innerHTML = `
      <div class="row">
        <div class="col-lg-8 mb-4">
          <div class="cart-panel">
          <div class="cart-head">
            <span>${count} item${count === 1 ? '' : 's'}</span>
            <button type="button" class="link-btn" data-clear>Clear cart</button>
          </div>
          <ul class="cart-list">${items.map(itemRow).join('')}</ul>
          </div>
          <a href="index.html#products-section" class="link-back"><i class="fas fa-arrow-left mr-2" aria-hidden="true"></i>Continue shopping</a>
        </div>
        <div class="col-lg-4">${summary()}</div>
      </div>`;
  }

  /* ---------- events (delegated, so they survive re-renders) ---------- */
  root.addEventListener('click', (e) => {
    const row = e.target.closest('.cart-item');
    const step = e.target.closest('[data-step]');
    if (row && step) {
      const input = row.querySelector('.qty-input');
      Shop.cart.setQuantity(row.dataset.id, Number(input.value) + Number(step.dataset.step));
      return;
    }
    if (row && e.target.closest('[data-remove]')) {
      const title = row.querySelector('.cart-title').textContent;
      row.classList.add('removing');
      setTimeout(() => {
        Shop.cart.remove(row.dataset.id);
        Shop.toast(`Removed “${title}”`, 'info');
      }, 200);
      return;
    }
    if (e.target.closest('[data-clear]')) {
      if (confirm('Remove all items from your cart?')) {
        Shop.cart.clear();
        Shop.toast('Cart cleared', 'info');
      }
      return;
    }
    if (e.target.closest('[data-remove-promo]')) {
      Shop.cart.removePromo();
      return;
    }
    if (e.target.closest('#checkout-btn')) checkout(e.target.closest('#checkout-btn'));
  });

  root.addEventListener('change', (e) => {
    if (!e.target.matches('.qty-input')) return;
    const row = e.target.closest('.cart-item');
    const value = Shop.cart.setQuantity(row.dataset.id, e.target.value);
    if (value !== Number(e.target.value)) e.target.value = value;
  });

  root.addEventListener('submit', (e) => {
    if (e.target.id !== 'promo-form') return;
    e.preventDefault();
    const input = document.getElementById('promo-input');
    if (Shop.cart.applyPromo(input.value)) {
      Shop.toast('Promo code applied!');
    } else {
      Shop.toast('That promo code is not valid.', 'error');
      input.focus();
    }
  });

  function checkout(button) {
    if (!Shop.requireLogin('Please log in to check out.')) return;
    button.disabled = true;
    button.innerHTML = '<span class="spinner-border spinner-border-sm mr-2" aria-hidden="true"></span>Placing order…';
    const totals = Shop.cart.totals();
    setTimeout(() => {
      document.getElementById('order-number').textContent = '#PS-' + Date.now().toString(36).toUpperCase();
      document.getElementById('order-total').textContent = money(totals.groups, 'total');
      Shop.cart.clear();
      $('#orderModal').modal('show');
    }, 800);
  }

  window.addEventListener('cart:change', render);
  render();
})(window.Shop = window.Shop || {});
