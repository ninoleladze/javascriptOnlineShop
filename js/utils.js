/* Shared helpers: escaping, formatting, storage, toasts and the product card. */
(function (Shop) {
  'use strict';

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  /** Escape any value before putting it into an HTML string. */
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);
  }

  function debounce(fn, wait = 300) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  const formatters = {};
  function formatPrice(value, currency = 'USD') {
    const amount = Number(value) || 0;
    try {
      formatters[currency] = formatters[currency] ||
        new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 });
      return formatters[currency].format(amount);
    } catch (e) {
      return `${amount.toFixed(2)} ${currency}`;
    }
  }

  function formatDate(value) {
    const d = new Date(value);
    return isNaN(d) ? '' : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function stars(rating) {
    const r = Math.max(0, Math.min(5, Number(rating) || 0));
    const full = Math.floor(r);
    const half = r - full >= 0.5;
    let html = '';
    for (let i = 0; i < 5; i++) {
      if (i < full) html += '<i class="fas fa-star"></i>';
      else if (i === full && half) html += '<i class="fas fa-star-half-alt"></i>';
      else html += '<i class="far fa-star"></i>';
    }
    return `<span class="stars" role="img" aria-label="Rated ${r.toFixed(1)} out of 5">${html}</span>`;
  }

  function placeholder(text, size = 400) {
    return `https://placehold.co/${size}x${size}/fce4ec/c2185b?text=${encodeURIComponent(String(text || 'PinkShop').slice(0, 24))}`;
  }

  function productImage(p) {
    if (!p) return placeholder();
    if (p.thumbnail) return p.thumbnail;
    if (Array.isArray(p.images) && p.images[0]) return p.images[0];
    if (p.category && p.category.image) return p.category.image;
    return placeholder(p.title);
  }

  function categoryName(p) {
    if (!p || !p.category) return '';
    return typeof p.category === 'string' ? p.category : p.category.name || '';
  }

  function capitalize(s) {
    s = String(s || '');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /** Brand names: short ones are acronyms (HP, LG, MSI), others are capitalised. */
  function brandName(s) {
    s = String(s || '');
    return s.length <= 3 ? s.toUpperCase() : capitalize(s);
  }

  /** Normalise an API product to the fields the shop uses. */
  function normalize(p) {
    const price = p.price || {};
    const current = Number(price.current ?? price) || 0;
    const before = Number(price.beforeDiscount) || current;
    if (p.normalized) return p;
    return {
      normalized: true,
      id: p._id || p.id,
      title: p.title || 'Untitled product',
      description: p.description || '',
      brand: p.brand || '',
      category: categoryName(p),
      categoryId: p.category && p.category.id,
      price: current,
      beforeDiscount: before,
      discount: Number(price.discountPercentage) || (before > current ? Math.round((1 - current / before) * 100) : 0),
      currency: price.currency || 'USD',
      rating: Number(p.rating) || 0,
      stock: Math.max(0, Number(p.stock) || 0),
      warranty: p.warranty,
      issueDate: p.issueDate,
      image: productImage(p),
      images: (Array.isArray(p.images) ? p.images : []).filter(Boolean),
      fallbackImage: (p.category && p.category.image) || placeholder(p.title),
    };
  }

  /* ---------- localStorage helpers ---------- */
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage full or disabled: ignore */
    }
  }

  /* ---------- toasts ---------- */
  function toast(message, type = 'success') {
    let box = document.getElementById('toast-container');
    if (!box) {
      box = document.createElement('div');
      box.id = 'toast-container';
      box.className = 'toast-stack';
      box.setAttribute('aria-live', 'polite');
      document.body.appendChild(box);
    }
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
    const el = document.createElement('div');
    el.className = `toast-item toast-${type}`;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.innerHTML = `<i class="fas ${icons[type] || icons.info}" aria-hidden="true"></i>
      <span>${esc(message)}</span>
      <button type="button" class="toast-close" aria-label="Close">&times;</button>`;
    const remove = () => {
      el.classList.add('leaving');
      setTimeout(() => el.remove(), 250);
    };
    el.querySelector('.toast-close').addEventListener('click', remove);
    box.appendChild(el);
    setTimeout(remove, 3500);
  }

  /* ---------- product card ---------- */
  const productCache = new Map();

  function productCard(raw) {
    const p = raw.normalized ? raw : normalize(raw);
    productCache.set(p.id, p);
    const inWishlist = Shop.wishlist && Shop.wishlist.has(p.id);
    const url = `product-details.html?id=${encodeURIComponent(p.id)}`;
    return `
      <article class="product-card" data-id="${esc(p.id)}">
        <a href="${url}" class="product-card-media" tabindex="-1" aria-hidden="true">
          ${p.discount > 0 ? `<span class="tag tag-sale">-${p.discount}%</span>` : ''}
          ${p.stock === 0 ? '<span class="tag tag-out">Sold out</span>' : ''}
          <img src="${esc(p.image)}" data-fallback="${esc(p.fallbackImage)}" alt="" loading="lazy" referrerpolicy="no-referrer">
        </a>
        <button type="button" class="wish-btn ${inWishlist ? 'active' : ''}" data-action="wishlist"
                aria-pressed="${inWishlist}" aria-label="${inWishlist ? 'Remove from' : 'Add to'} wishlist">
          <i class="${inWishlist ? 'fas' : 'far'} fa-heart"></i>
        </button>
        <div class="product-card-body">
          <div class="product-card-meta">
            <span>${esc(brandName(p.brand))}</span>
            <span>${stars(p.rating)} <small>${p.rating.toFixed(1)}</small></span>
          </div>
          <h3 class="product-card-title"><a href="${url}">${esc(p.title)}</a></h3>
          <div class="product-card-footer">
            <div class="price-block">
              <span class="price">${formatPrice(p.price, p.currency)}</span>
              ${p.beforeDiscount > p.price ? `<s class="old-price">${formatPrice(p.beforeDiscount, p.currency)}</s>` : ''}
            </div>
            <button type="button" class="btn btn-pink btn-sm add-btn" data-action="add-to-cart" ${p.stock === 0 ? 'disabled' : ''}
                    aria-label="Add ${esc(p.title)} to cart">
              <i class="fas fa-cart-plus" aria-hidden="true"></i><span class="d-none d-sm-inline ml-1">${p.stock === 0 ? 'Sold out' : 'Add'}</span>
            </button>
          </div>
        </div>
      </article>`;
  }

  function skeletonCards(count = 6) {
    return Array.from({ length: count }, () => `
      <div class="product-card skeleton" aria-hidden="true">
        <div class="product-card-media"></div>
        <div class="product-card-body"><div class="sk-line"></div><div class="sk-line short"></div><div class="sk-line"></div></div>
      </div>`).join('');
  }

  /** Handles add-to-cart and wishlist clicks inside any product grid. */
  function bindProductGrid(container) {
    if (!container || container.dataset.bound) return;
    container.dataset.bound = '1';
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const card = btn.closest('[data-id]');
      const product = card && productCache.get(card.dataset.id);
      if (!product) return;

      if (btn.dataset.action === 'add-to-cart') {
        const added = Shop.cart.add(product, 1);
        if (added) {
          toast(`“${product.title}” added to cart`);
          btn.classList.add('pulse');
          setTimeout(() => btn.classList.remove('pulse'), 600);
        }
      } else if (btn.dataset.action === 'wishlist') {
        const active = Shop.wishlist.toggle(product);
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active);
        btn.setAttribute('aria-label', `${active ? 'Remove from' : 'Add to'} wishlist`);
        btn.querySelector('i').className = `${active ? 'fas' : 'far'} fa-heart`;
        toast(active ? 'Saved to wishlist' : 'Removed from wishlist', 'info');
      }
    });
  }

  /* Swap broken images for a fallback once (works for images added later too). */
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img.tagName !== 'IMG' || img.dataset.failed) return;
    img.dataset.failed = '1';
    img.classList.add('is-fallback');
    img.src = img.dataset.fallback || placeholder(img.alt);
  }, true);

  Object.assign(Shop, {
    esc, debounce, formatPrice, formatDate, stars, placeholder, normalize, capitalize, brandName,
    readJSON, writeJSON, toast, productCard, skeletonCards, bindProductGrid, productCache,
  });
})(window.Shop = window.Shop || {});
