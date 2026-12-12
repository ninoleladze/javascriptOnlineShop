/* Product details page. */
(function (Shop) {
  'use strict';

  const { esc, api } = Shop;
  const container = document.getElementById('product-container');
  const id = new URLSearchParams(location.search).get('id');
  let product = null;

  function showMessage(icon, title, text) {
    container.setAttribute('aria-busy', 'false');
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas ${icon}" aria-hidden="true"></i>
        <h1 class="h3">${esc(title)}</h1>
        <p>${esc(text)}</p>
        <a href="index.html#products-section" class="btn btn-pink">Back to the shop</a>
      </div>`;
  }

  function stockText(p) {
    if (p.stock === 0) return '<span class="stock stock-out"><i class="fas fa-times-circle" aria-hidden="true"></i> Out of stock</span>';
    if (p.stock <= 5) return `<span class="stock stock-low"><i class="fas fa-exclamation-circle" aria-hidden="true"></i> Only ${p.stock} left</span>`;
    return `<span class="stock stock-in"><i class="fas fa-check-circle" aria-hidden="true"></i> In stock (${p.stock})</span>`;
  }

  function render(p) {
    const gallery = [...new Set([p.image, ...p.images].filter(Boolean))].slice(0, 10);
    const inWish = Shop.wishlist.has(p.id);
    document.title = `${p.title} — PinkShop`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = p.description.slice(0, 155);

    document.getElementById('breadcrumb').innerHTML = `
      <li class="breadcrumb-item"><a href="index.html">Home</a></li>
      ${p.categoryId ? `<li class="breadcrumb-item"><a href="index.html?category=${encodeURIComponent(p.categoryId)}#products-section">${esc(Shop.capitalize(p.category))}</a></li>` : ''}
      <li class="breadcrumb-item active" aria-current="page">${esc(p.title)}</li>`;

    container.setAttribute('aria-busy', 'false');
    container.innerHTML = `
      <div class="row">
        <div class="col-lg-6 mb-4">
          <div class="gallery">
            <div class="gallery-main">
              ${p.discount > 0 ? `<span class="tag tag-sale">-${p.discount}%</span>` : ''}
              <img id="main-image" src="${esc(gallery[0])}" data-fallback="${esc(p.fallbackImage)}" alt="${esc(p.title)}" referrerpolicy="no-referrer">
            </div>
            <div class="gallery-thumbs" role="list" hidden></div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="product-info">
            <p class="eyebrow mb-2">${esc(Shop.brandName(p.brand))}</p>
            <h1 class="product-title">${esc(p.title)}</h1>
            <div class="rating-line" id="rating-summary">
              ${Shop.stars(p.rating)}<span>${p.rating.toFixed(1)} out of 5</span>
            </div>

            <p class="product-description">${esc(p.description || 'No description available.')}</p>

            <div class="price-panel">
              <div class="price-block">
                <span class="price price-xl">${Shop.formatPrice(p.price, p.currency)}</span>
                ${p.beforeDiscount > p.price ? `
                  <s class="old-price">${Shop.formatPrice(p.beforeDiscount, p.currency)}</s>
                  <span class="save-badge">Save ${Shop.formatPrice(p.beforeDiscount - p.price, p.currency)}</span>` : ''}
              </div>
              <div class="note">${stockText(p)}</div>
            </div>

            <div class="buy-row">
              <div class="qty" role="group" aria-label="Quantity">
                <button type="button" class="qty-btn" data-step="-1" aria-label="Decrease quantity"><i class="fas fa-minus" aria-hidden="true"></i></button>
                <input type="number" id="qty" class="qty-input" value="1" min="1" max="${Math.max(1, p.stock)}" aria-label="Quantity" ${p.stock === 0 ? 'disabled' : ''}>
                <button type="button" class="qty-btn" data-step="1" aria-label="Increase quantity"><i class="fas fa-plus" aria-hidden="true"></i></button>
              </div>
              <button type="button" class="btn btn-pink btn-lg flex-grow-1" id="add-btn" ${p.stock === 0 ? 'disabled' : ''}>
                <i class="fas fa-shopping-bag mr-2" aria-hidden="true"></i>${p.stock === 0 ? 'Out of stock' : 'Add to cart'}
              </button>
              <button type="button" class="btn btn-outline-pink btn-lg icon-btn ${inWish ? 'active' : ''}" id="wish-btn"
                      aria-pressed="${inWish}" aria-label="${inWish ? 'Remove from' : 'Add to'} wishlist">
                <i class="${inWish ? 'fas' : 'far'} fa-heart" aria-hidden="true"></i>
              </button>
              <button type="button" class="btn btn-outline-pink btn-lg icon-btn" id="share-btn" aria-label="Share this product">
                <i class="fas fa-share-alt" aria-hidden="true"></i>
              </button>
            </div>

            <div class="perks">
              <div><i class="fas fa-truck" aria-hidden="true"></i>Free delivery</div>
              <div><i class="fas fa-undo-alt" aria-hidden="true"></i>30-day returns</div>
              <div><i class="fas fa-lock" aria-hidden="true"></i>Secure checkout</div>
            </div>

            <ul class="spec-list">
              ${p.category ? `<li><span>Category</span>${esc(Shop.capitalize(p.category))}</li>` : ''}
              <li><span>Brand</span>${esc(Shop.brandName(p.brand))}</li>
              ${p.warranty ? `<li><span>Warranty</span>${esc(p.warranty)} year${p.warranty > 1 ? 's' : ''}</li>` : ''}
              ${p.issueDate ? `<li><span>Released</span>${esc(Shop.formatDate(p.issueDate))}</li>` : ''}
            </ul>

            <div class="rate-box">
              <div>
                <p class="mb-0 font-weight-600">Rate this product</p>
                <small class="text-muted">Needs an account with a verified email.</small>
              </div>
              <div class="star-input" role="radiogroup" aria-label="Your rating">
                ${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-checked="false" data-rate="${n}" aria-label="${n} star${n > 1 ? 's' : ''}"><i class="far fa-star" aria-hidden="true"></i></button>`).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>`;

    bindDetails(p);
    setupGallery(p, gallery);
  }

  /* Resolves to true if the image URL actually loads (broken links are dropped). */
  function probe(src) {
    return new Promise((resolve) => {
      const img = new Image();
      const timer = setTimeout(() => resolve(false), 8000);
      img.referrerPolicy = 'no-referrer';
      img.onload = () => { clearTimeout(timer); resolve(img.naturalWidth > 0); };
      img.onerror = () => { clearTimeout(timer); resolve(false); };
      img.src = src;
    });
  }

  async function setupGallery(p, gallery) {
    const results = await Promise.all(gallery.map(probe));
    const main = document.getElementById('main-image');
    if (!main) return; // page re-rendered meanwhile
    const images = gallery.filter((_, i) => results[i]);

    // No working photo at all: one fallback picture, no thumbs or arrows.
    if (!images.length) {
      if (!main.dataset.failed) {
        main.dataset.failed = '1';
        main.classList.add('is-fallback');
        main.src = p.fallbackImage;
      }
      return;
    }

    let index = 0;
    const show = (i) => {
      index = (i + images.length) % images.length;
      delete main.dataset.failed;
      main.classList.remove('is-fallback');
      main.src = images[index];
      container.querySelectorAll('.thumb').forEach((t, n) => {
        t.classList.toggle('active', n === index);
        if (n === index) t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      });
      const counter = container.querySelector('.gallery-counter');
      if (counter) counter.textContent = `${index + 1} / ${images.length}`;
    };

    if (main.getAttribute('src') !== images[0] || main.dataset.failed) show(0);
    if (images.length < 2) return;

    const stage = container.querySelector('.gallery-main');
    stage.insertAdjacentHTML('beforeend', `
      <button type="button" class="gallery-nav prev" aria-label="Previous image"><i class="fas fa-chevron-left" aria-hidden="true"></i></button>
      <button type="button" class="gallery-nav next" aria-label="Next image"><i class="fas fa-chevron-right" aria-hidden="true"></i></button>
      <span class="gallery-counter" aria-live="polite">1 / ${images.length}</span>`);
    stage.querySelector('.prev').addEventListener('click', () => show(index - 1));
    stage.querySelector('.next').addEventListener('click', () => show(index + 1));

    const thumbs = container.querySelector('.gallery-thumbs');
    thumbs.innerHTML = images.map((src, i) => `
      <button type="button" class="thumb ${i === 0 ? 'active' : ''}" aria-label="Show image ${i + 1}" role="listitem">
        <img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer">
      </button>`).join('');
    thumbs.hidden = false;
    thumbs.querySelectorAll('.thumb').forEach((t, i) => t.addEventListener('click', () => show(i)));

    // Keyboard arrows (when not typing) and touch swipe.
    document.addEventListener('keydown', (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.body.classList.contains('modal-open')) return;
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    let startX = null;
    stage.addEventListener('touchstart', (e) => (startX = e.touches[0].clientX), { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  function bindDetails(p) {
    const qty = document.getElementById('qty');
    const max = Math.max(1, p.stock);
    const clamp = (v) => Math.max(1, Math.min(max, Math.floor(Number(v)) || 1));

    container.querySelectorAll('[data-step]').forEach((btn) =>
      btn.addEventListener('click', () => (qty.value = clamp(Number(qty.value) + Number(btn.dataset.step)))));
    qty.addEventListener('change', () => (qty.value = clamp(qty.value)));

    document.getElementById('add-btn').addEventListener('click', () => {
      const n = clamp(qty.value);
      if (Shop.cart.add(p, n)) {
        Shop.toast(`${n} × “${p.title}” added to cart`);
        qty.value = 1;
      }
    });

    const wishBtn = document.getElementById('wish-btn');
    wishBtn.addEventListener('click', () => {
      const on = Shop.wishlist.toggle(p);
      wishBtn.classList.toggle('active', on);
      wishBtn.setAttribute('aria-pressed', on);
      wishBtn.setAttribute('aria-label', `${on ? 'Remove from' : 'Add to'} wishlist`);
      wishBtn.querySelector('i').className = `${on ? 'fas' : 'far'} fa-heart`;
      Shop.toast(on ? 'Saved to wishlist' : 'Removed from wishlist', 'info');
    });

    document.getElementById('share-btn').addEventListener('click', async () => {
      const data = { title: p.title, text: `Check out ${p.title} on PinkShop`, url: location.href };
      if (navigator.share) {
        try { await navigator.share(data); } catch (e) { /* cancelled */ }
        return;
      }
      try {
        await navigator.clipboard.writeText(location.href);
        Shop.toast('Link copied to clipboard', 'info');
      } catch (e) {
        Shop.toast('Could not copy the link', 'error');
      }
    });

    const stars = container.querySelectorAll('[data-rate]');
    const paint = (n) => stars.forEach((s) => {
      const on = Number(s.dataset.rate) <= n;
      s.querySelector('i').className = `${on ? 'fas' : 'far'} fa-star`;
    });
    stars.forEach((star) => {
      star.addEventListener('mouseenter', () => paint(Number(star.dataset.rate)));
      star.addEventListener('focus', () => paint(Number(star.dataset.rate)));
      star.addEventListener('click', () => rate(p, Number(star.dataset.rate), stars, paint));
    });
    container.querySelector('.star-input').addEventListener('mouseleave', () => {
      const chosen = container.querySelector('[data-rate][aria-checked="true"]');
      paint(chosen ? Number(chosen.dataset.rate) : 0);
    });
  }

  async function rate(p, value, stars, paint) {
    if (!Shop.requireLogin('Log in to rate this product.')) return;
    try {
      const updated = await api.rateProduct(p.id, value);
      stars.forEach((s) => s.setAttribute('aria-checked', String(Number(s.dataset.rate) === value)));
      paint(value);
      if (updated && updated.rating !== undefined) {
        p.rating = Number(updated.rating) || p.rating;
        document.getElementById('rating-summary').innerHTML =
          `${Shop.stars(p.rating)}<span>${p.rating.toFixed(1)} out of 5</span>`;
      }
      Shop.toast('Thanks for your rating!');
    } catch (err) {
      Shop.toast(err.message, 'error');
      if (err.status === 401) Shop.requireLogin();
    }
  }

  async function loadRelated(p) {
    if (!p.categoryId) return;
    try {
      const data = await api.searchProducts({ categoryId: p.categoryId, pageSize: 50, sortBy: 'rating', sortDirection: 'desc' });
      const items = (data.products || []).map(Shop.normalize).filter((x) => x.id !== p.id);
      // Prefer same brand, then best rated.
      items.sort((a, b) => (b.brand === p.brand) - (a.brand === p.brand));
      const related = items.slice(0, 4);
      if (!related.length) return;
      const grid = document.getElementById('related-grid');
      grid.innerHTML = related.map(Shop.productCard).join('');
      Shop.bindProductGrid(grid);
      document.getElementById('related-section').classList.remove('d-none');
    } catch (e) {
      /* related products are optional */
    }
  }

  async function init() {
    if (!id) {
      showMessage('fa-question-circle', 'No product selected', 'Pick a product from the shop to see its details.');
      return;
    }
    try {
      product = Shop.normalize(await api.getProduct(id));
      render(product);
      loadRelated(product);
    } catch (err) {
      if (err.status === 404 || err.status === 400) {
        showMessage('fa-box-open', 'Product not found', 'This product may have been removed or the link is wrong.');
      } else {
        showMessage('fa-wifi', "Couldn't load this product", err.message);
      }
    }
  }

  init();
})(window.Shop = window.Shop || {});
