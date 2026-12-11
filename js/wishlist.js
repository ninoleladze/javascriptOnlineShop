/* Wishlist page. */
(function (Shop) {
  'use strict';

  const root = document.getElementById('wishlist-root');

  function render() {
    const items = Shop.wishlist.items();
    if (!items.length) {
      root.innerHTML = `
        <div class="empty-state">
          <i class="far fa-heart" aria-hidden="true"></i>
          <h2 class="h3">Your wishlist is empty</h2>
          <p>Tap the heart on any product to save it for later.</p>
          <a href="index.html#products-section" class="btn btn-pink">Discover products</a>
        </div>`;
      return;
    }
    root.innerHTML = `
      <p class="text-muted">${items.length} saved item${items.length === 1 ? '' : 's'}</p>
      <div class="product-grid product-grid-4" id="wishlist-grid">
        ${items.map((i) => Shop.productCard({ description: '', images: [], ...i, normalized: true })).join('')}
      </div>`;
    Shop.bindProductGrid(document.getElementById('wishlist-grid'));
  }

  window.addEventListener('wishlist:change', render);
  render();
})(window.Shop = window.Shop || {});
