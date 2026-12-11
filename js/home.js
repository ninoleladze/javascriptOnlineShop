/* Home page: featured deal, categories, and the filterable product grid. */
(function (Shop) {
  'use strict';

  const { esc, api } = Shop;
  const PAGE_SIZE = 12;
  const DEFAULT_SORT = 'rating-desc';
  const SORTS = {
    'price-asc': { sortBy: 'price', sortDirection: 'asc' },
    'price-desc': { sortBy: 'price', sortDirection: 'desc' },
    'rating-desc': { sortBy: 'rating', sortDirection: 'desc' },
    newest: { sortBy: 'issue_date', sortDirection: 'desc' },
  };

  const grid = document.getElementById('product-grid');
  const form = document.getElementById('filter-form');
  const sortSelect = document.getElementById('sort-select');
  const countEl = document.getElementById('result-count');
  const chipsEl = document.getElementById('active-filters');
  const pagerEl = document.getElementById('pagination');

  let categories = [];
  let brands = [];
  let requestId = 0;

  /* ---------- state <-> URL ---------- */
  function readState() {
    const p = new URLSearchParams(location.search);
    return {
      q: p.get('q') || '',
      category: p.get('category') || '',
      brand: p.get('brand') || '',
      min: p.get('min') || '',
      max: p.get('max') || '',
      rating: p.get('rating') || '',
      sort: SORTS[p.get('sort')] ? p.get('sort') : DEFAULT_SORT,
      page: Math.max(1, parseInt(p.get('page'), 10) || 1),
    };
  }
  let state = readState();

  function writeState() {
    const p = new URLSearchParams();
    Object.entries(state).forEach(([k, v]) => {
      if (v && !(k === 'page' && v === 1) && !(k === 'sort' && v === DEFAULT_SORT)) p.set(k, v);
    });
    const qs = p.toString();
    history.replaceState(null, '', `${location.pathname}${qs ? '?' + qs : ''}${location.hash}`);
  }

  function syncForm() {
    form.category.value = state.category;
    form.brand.value = state.brand;
    form.min.value = state.min;
    form.max.value = state.max;
    form.querySelectorAll('[name="rating"]').forEach((r) => (r.checked = r.value === state.rating));
    sortSelect.value = state.sort;
    const navInput = document.getElementById('nav-search-input');
    if (navInput) navInput.value = state.q;
  }

  /* ---------- product grid ---------- */
  async function loadProducts({ scroll = false } = {}) {
    const id = ++requestId;
    writeState();
    renderChips();
    grid.setAttribute('aria-busy', 'true');
    grid.innerHTML = Shop.skeletonCards(6);
    if (scroll) document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' });

    let min = state.min, max = state.max;
    if (min && max && Number(min) > Number(max)) [min, max] = [max, min];

    try {
      const data = await api.searchProducts({
        page: state.page,
        pageSize: PAGE_SIZE,
        keywords: state.q,
        categoryId: state.category,
        brand: state.brand,
        rating: state.rating,
        priceMin: min,
        priceMax: max,
        ...SORTS[state.sort],
      });
      if (id !== requestId) return; // a newer request has started
      const products = data.products || [];
      const total = data.total || 0;
      const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      if (state.page > pages && total > 0) {
        state.page = pages;
        return loadProducts();
      }
      countEl.textContent = total
        ? `Showing ${(state.page - 1) * PAGE_SIZE + 1}–${(state.page - 1) * PAGE_SIZE + products.length} of ${total} products`
        : '';
      grid.innerHTML = products.length ? products.map(Shop.productCard).join('') : emptyState();
      renderPager(pages);
    } catch (err) {
      if (id !== requestId) return;
      countEl.textContent = '';
      pagerEl.innerHTML = '';
      grid.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-wifi" aria-hidden="true"></i>
          <h3>Couldn't load products</h3>
          <p>${esc(err.message)}</p>
          <button class="btn btn-pink" type="button" data-retry>Try again</button>
        </div>`;
    } finally {
      if (id === requestId) grid.setAttribute('aria-busy', 'false');
    }
  }

  function emptyState() {
    return `
      <div class="empty-state">
        <i class="fas fa-search" aria-hidden="true"></i>
        <h3>No products found</h3>
        <p>${state.q ? `Nothing matches “${esc(state.q)}”.` : 'No products match these filters.'} Try changing or clearing your filters.</p>
        <button class="btn btn-outline-pink" type="button" data-clear-all>Clear all filters</button>
      </div>`;
  }

  function renderPager(pages) {
    if (pages <= 1) {
      pagerEl.innerHTML = '';
      return;
    }
    const item = (page, label, { disabled = false, active = false, aria = '' } = {}) => `
      <li class="page-item ${disabled ? 'disabled' : ''} ${active ? 'active' : ''}">
        <button type="button" class="page-link" data-page="${page}" ${disabled ? 'disabled' : ''} ${active ? 'aria-current="page"' : ''} ${aria ? `aria-label="${aria}"` : ''}>${label}</button>
      </li>`;
    let html = item(state.page - 1, '&laquo;', { disabled: state.page === 1, aria: 'Previous page' });
    for (let i = 1; i <= pages; i++) html += item(i, i, { active: i === state.page });
    html += item(state.page + 1, '&raquo;', { disabled: state.page === pages, aria: 'Next page' });
    pagerEl.innerHTML = `<ul class="pagination justify-content-center">${html}</ul>`;
  }

  function renderChips() {
    const chips = [];
    const cat = categories.find((c) => String(c.id) === state.category);
    if (state.q) chips.push(['q', `“${state.q}”`]);
    if (state.category) chips.push(['category', Shop.capitalize(cat ? cat.name : state.category)]);
    if (state.brand) chips.push(['brand', Shop.brandName(state.brand)]);
    if (state.min) chips.push(['min', `Price from ${state.min}`]);
    if (state.max) chips.push(['max', `Price up to ${state.max}`]);
    if (state.rating) chips.push(['rating', `${state.rating}+ stars`]);
    chipsEl.innerHTML = chips.length
      ? chips.map(([k, label]) => `<button type="button" class="chip" data-remove="${k}" aria-label="Remove filter ${esc(label)}">${esc(label)} <i class="fas fa-times" aria-hidden="true"></i></button>`).join('') +
        '<button type="button" class="chip chip-clear" data-clear-all>Clear all</button>'
      : '';
  }

  function update(changes, opts) {
    state = { ...state, ...changes, page: changes.page || 1 };
    syncForm();
    if (brands.length) renderBrandRow(brands);
    loadProducts(opts);
  }

  /* ---------- featured deal + categories + brands ---------- */
  function startCountdown(el) {
    const tick = () => {
      const now = new Date();
      const end = new Date(now); end.setHours(24, 0, 0, 0);
      const s = Math.max(0, Math.floor((end - now) / 1000));
      const pad = (n) => String(n).padStart(2, '0');
      el.innerHTML = `<i class="far fa-clock" aria-hidden="true"></i> Ends in <b>${pad(Math.floor(s / 3600))}</b>:<b>${pad(Math.floor(s / 60) % 60)}</b>:<b>${pad(s % 60)}</b>`;
    };
    tick();
    setInterval(tick, 1000);
  }

  async function loadFeatured() {
    const box = document.getElementById('featured-deal');
    try {
      const data = await api.searchProducts({ pageSize: 50, sortBy: 'rating', sortDirection: 'desc' });
      const all = (data.products || []).map(Shop.normalize);
      const stat = document.getElementById('stat-products');
      if (stat && data.total) stat.textContent = data.total;
      // The deal of the day: the biggest discount among in-stock products.
      const deal = all.filter((p) => p.stock > 0).sort((a, b) => b.discount - a.discount)[0];
      if (!deal) throw new Error('No deal');
      Shop.productCache.set(deal.id, deal);
      box.dataset.id = deal.id;
      const url = `product-details.html?id=${encodeURIComponent(deal.id)}`;
      box.innerHTML = `
        <div class="featured-top">
          <span class="tag tag-sale">Deal of the day · -${deal.discount}%</span>
          <span class="countdown" aria-hidden="true"></span>
        </div>
        <a href="${url}" class="featured-media" tabindex="-1" aria-hidden="true">
          <img src="${esc(deal.image)}" data-fallback="${esc(deal.fallbackImage)}" alt="" referrerpolicy="no-referrer">
        </a>
        <div class="featured-body">
          <div class="meta">${esc(Shop.brandName(deal.brand))} <span>·</span> ${Shop.stars(deal.rating)}</div>
          <h2><a href="${url}">${esc(deal.title)}</a></h2>
          <div class="d-flex align-items-center justify-content-between flex-wrap" style="gap:.75rem">
            <div class="price-block">
              <span class="price price-lg">${Shop.formatPrice(deal.price, deal.currency)}</span>
              <s class="old-price">${Shop.formatPrice(deal.beforeDiscount, deal.currency)}</s>
            </div>
            <button type="button" class="btn btn-pink" data-action="add-to-cart"><i class="fas fa-cart-plus mr-2" aria-hidden="true"></i>Add to cart</button>
          </div>
        </div>`;
      startCountdown(box.querySelector('.countdown'));
      Shop.bindProductGrid(box);
    } catch (e) {
      box.innerHTML = `<div class="featured-fallback"><i class="fas fa-laptop" aria-hidden="true"></i><i class="fas fa-mobile-alt" aria-hidden="true"></i></div>`;
    }
  }

  function renderBrandRow(brands) {
    const row = document.getElementById('brand-row');
    if (!row) return;
    row.innerHTML = '<span class="brand-label">Shop by brand</span>' + brands.map((b) =>
      `<button type="button" class="brand-btn ${b === state.brand ? 'active' : ''}" data-brand="${esc(b)}" aria-pressed="${b === state.brand}">${esc(Shop.brandName(b))}</button>`).join('');
  }

  async function loadFilterOptions() {
    try {
      const [cats, brandList] = await Promise.all([api.getCategories(), api.getBrands()]);
      categories = Array.isArray(cats) ? cats : [];
      brands = (Array.isArray(brandList) ? brandList : []).sort();
      form.category.innerHTML = '<option value="">All categories</option>' +
        categories.map((c) => `<option value="${esc(c.id)}">${esc(Shop.capitalize(c.name))}</option>`).join('');
      form.brand.innerHTML = '<option value="">All brands</option>' +
        brands.map((b) => `<option value="${esc(b)}">${esc(Shop.brandName(b))}</option>`).join('');
      const statBrands = document.getElementById('stat-brands');
      if (statBrands && brands.length) statBrands.textContent = brands.length;
      renderBrandRow(brands);

      const counts = await Promise.all(categories.map((c) =>
        api.searchProducts({ categoryId: c.id, pageSize: 1 }).then((d) => d.total).catch(() => null)));
      document.getElementById('category-tiles').innerHTML = categories.map((c, i) => `
        <button type="button" class="category-card" data-category="${esc(c.id)}">
          <div>
            <h3>${esc(Shop.capitalize(c.name))}</h3>
            ${counts[i] != null ? `<span class="count">${counts[i]} products</span>` : ''}
            <div class="go">Shop now <i class="fas fa-arrow-right" aria-hidden="true"></i></div>
          </div>
          <img src="${esc(c.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">
        </button>`).join('');
      syncForm();
      renderChips();
    } catch (e) {
      /* filters still work without the option lists */
    }
  }

  /* ---------- events ---------- */
  form.addEventListener('change', (e) => {
    if (e.target.name === 'min' || e.target.name === 'max') return; // handled on input
    update({ [e.target.name]: e.target.value });
  });
  const onPrice = Shop.debounce(() => update({ min: form.min.value, max: form.max.value }), 600);
  form.min.addEventListener('input', onPrice);
  form.max.addEventListener('input', onPrice);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', (e) => {
    e.preventDefault();
    update({ category: '', brand: '', min: '', max: '', rating: '' });
  });
  sortSelect.addEventListener('change', () => update({ sort: sortSelect.value }));

  pagerEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-page]');
    if (btn && !btn.disabled) update({ page: Number(btn.dataset.page) }, { scroll: true });
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-retry]')) loadProducts();
    if (e.target.closest('[data-clear-all]')) update({ q: '', category: '', brand: '', min: '', max: '', rating: '' });
    const chip = e.target.closest('[data-remove]');
    if (chip) update({ [chip.dataset.remove]: '' });
    const brandBtn = e.target.closest('[data-brand]');
    if (brandBtn) update({ brand: brandBtn.dataset.brand === state.brand ? '' : brandBtn.dataset.brand }, { scroll: true });
    const tile = e.target.closest('[data-category]');
    if (tile) update({ category: tile.dataset.category }, { scroll: true });
  });

  // Live search from the header while on the home page.
  const navInput = document.getElementById('nav-search-input');
  if (navInput) {
    navInput.addEventListener('input', Shop.debounce(() => {
      if (navInput.value.trim() !== state.q) update({ q: navInput.value.trim() });
    }, 500));
  }

  document.getElementById('newsletter-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('newsletter-email');
    if (!input.checkValidity() || !input.value.trim()) {
      Shop.toast('Please enter a valid email address.', 'error');
      input.focus();
      return;
    }
    input.value = '';
    Shop.toast('Thanks for subscribing! Use code PINK10 for 10% off.');
  });

  // Wishlist hearts on cards should reflect changes made elsewhere.
  window.addEventListener('wishlist:change', () => {
    grid.querySelectorAll('[data-id]').forEach((card) => {
      const btn = card.querySelector('[data-action="wishlist"]');
      if (!btn) return;
      const on = Shop.wishlist.has(card.dataset.id);
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on);
      btn.querySelector('i').className = `${on ? 'fas' : 'far'} fa-heart`;
    });
  });

  Shop.home = { search: (q) => update({ q }, { scroll: true }) };

  Shop.bindProductGrid(grid);
  syncForm();
  loadFilterOptions();
  loadFeatured();
  loadProducts({ scroll: Boolean(state.q) && !location.hash });
})(window.Shop = window.Shop || {});
