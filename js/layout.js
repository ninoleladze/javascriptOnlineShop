/* Shared header, footer and auth modals, rendered once for every page. */
(function (Shop) {
  'use strict';

  const { esc } = Shop;
  const page = document.body.dataset.page;

  function navLink(href, label, key) {
    const active = key === page;
    return `<li class="nav-item"><a class="nav-link ${active ? 'active' : ''}" href="${href}" ${active ? 'aria-current="page"' : ''}>${label}</a></li>`;
  }

  function headerHtml() {
    const q = new URLSearchParams(location.search).get('q') || '';
    return `
    <a class="skip-link" href="#main">Skip to content</a>
    <nav class="navbar navbar-expand-lg navbar-dark site-nav" aria-label="Main">
      <div class="container">
        <a class="navbar-brand" href="index.html"><i class="fas fa-shopping-bag mr-2" aria-hidden="true"></i>PinkShop</a>
        <div class="d-flex align-items-center order-lg-3">
          <a class="nav-icon" href="wishlist.html" aria-label="Wishlist">
            <i class="fas fa-heart" aria-hidden="true"></i><span class="nav-badge d-none" data-badge="wishlist">0</span>
          </a>
          <a class="nav-icon" href="cart.html" aria-label="Cart">
            <i class="fas fa-shopping-cart" aria-hidden="true"></i><span class="nav-badge d-none" data-badge="cart">0</span>
          </a>
          <div id="account-slot" class="ml-2"></div>
          <button class="navbar-toggler ml-2" type="button" data-toggle="collapse" data-target="#mainNav"
                  aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
          </button>
        </div>
        <div class="collapse navbar-collapse order-lg-2" id="mainNav">
          <ul class="navbar-nav mr-auto">
            ${navLink('index.html', 'Home', 'home')}
            ${navLink('index.html#products-section', 'Shop', 'shop')}
            ${navLink('wishlist.html', 'Wishlist', 'wishlist')}
            ${navLink('cart.html', 'Cart', 'cart')}
          </ul>
          <form id="nav-search" class="nav-search my-2 my-lg-0 mr-lg-3" role="search">
            <label for="nav-search-input" class="sr-only">Search products</label>
            <input id="nav-search-input" type="search" name="q" class="form-control" placeholder="Search products…" value="${esc(q)}" autocomplete="off">
            <button type="submit" aria-label="Search"><i class="fas fa-search" aria-hidden="true"></i></button>
          </form>
        </div>
      </div>
    </nav>`;
  }

  function footerHtml() {
    return `
    <footer class="site-footer">
      <div class="container">
        <div class="row">
          <div class="col-md-5 mb-4">
            <h2 class="footer-title">PinkShop</h2>
            <p>Laptops and phones from the brands you love — hand-picked deals, fast delivery and easy returns.</p>
          </div>
          <div class="col-6 col-md-3 mb-4">
            <h2 class="footer-title">Shop</h2>
            <ul class="footer-links">
              <li><a href="index.html#products-section">All products</a></li>
              <li><a href="index.html?category=1#products-section">Laptops</a></li>
              <li><a href="index.html?category=2#products-section">Phones</a></li>
            </ul>
          </div>
          <div class="col-6 col-md-4 mb-4">
            <h2 class="footer-title">Account</h2>
            <ul class="footer-links">
              <li><a href="cart.html">Cart</a></li>
              <li><a href="wishlist.html">Wishlist</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p class="mb-0">&copy; ${new Date().getFullYear()} PinkShop · Demo store powered by the
            <a href="https://everrest.educata.dev" target="_blank" rel="noopener">EverREST API</a></p>
        </div>
      </div>
    </footer>`;
  }

  function modalsHtml() {
    return `
    <div class="modal fade" id="loginModal" tabindex="-1" aria-labelledby="loginTitle" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="modal-title h5" id="loginTitle">Welcome back</h2>
            <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
          </div>
          <div class="modal-body">
            <div class="alert alert-danger d-none" role="alert" data-error></div>
            <form id="login-form" novalidate>
              <div class="form-group">
                <label for="login-email">Email</label>
                <input type="email" class="form-control" id="login-email" name="email" required autocomplete="email">
              </div>
              <div class="form-group">
                <label for="login-password">Password</label>
                <div class="input-group">
                  <input type="password" class="form-control" id="login-password" name="password" required autocomplete="current-password">
                  <div class="input-group-append">
                    <button class="btn btn-outline-secondary" type="button" data-toggle-password="login-password" aria-label="Show password"><i class="far fa-eye"></i></button>
                  </div>
                </div>
              </div>
              <button type="submit" class="btn btn-pink btn-block">Log in</button>
            </form>
            <p class="text-center mt-3 mb-0">New here? <a href="#" data-switch-modal="#registerModal">Create an account</a></p>
          </div>
        </div>
      </div>
    </div>

    <div class="modal fade" id="registerModal" tabindex="-1" aria-labelledby="registerTitle" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="modal-title h5" id="registerTitle">Create your account</h2>
            <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
          </div>
          <div class="modal-body">
            <div class="alert alert-danger d-none" role="alert" data-error></div>
            <form id="register-form" novalidate>
              <div class="form-row">
                <div class="form-group col-sm-6">
                  <label for="reg-first">First name</label>
                  <input class="form-control" id="reg-first" name="firstName" required minlength="2" maxlength="20" autocomplete="given-name">
                </div>
                <div class="form-group col-sm-6">
                  <label for="reg-last">Last name</label>
                  <input class="form-control" id="reg-last" name="lastName" required minlength="2" maxlength="20" autocomplete="family-name">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group col-sm-6">
                  <label for="reg-email">Email</label>
                  <input type="email" class="form-control" id="reg-email" name="email" required autocomplete="email">
                </div>
                <div class="form-group col-sm-6">
                  <label for="reg-password">Password</label>
                  <input type="password" class="form-control" id="reg-password" name="password" required minlength="8" maxlength="30" autocomplete="new-password">
                  <small class="form-text text-muted">8–30 characters.</small>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group col-sm-4">
                  <label for="reg-age">Age</label>
                  <input type="number" class="form-control" id="reg-age" name="age" required min="1" max="120">
                </div>
                <div class="form-group col-sm-4">
                  <label for="reg-gender">Gender</label>
                  <select class="form-control" id="reg-gender" name="gender" required>
                    <option value="">Choose…</option>
                    <option value="FEMALE">Female</option>
                    <option value="MALE">Male</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div class="form-group col-sm-4">
                  <label for="reg-phone">Phone</label>
                  <input type="tel" class="form-control" id="reg-phone" name="phone" required placeholder="+995599123456" autocomplete="tel">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group col-sm-8">
                  <label for="reg-address">Address</label>
                  <input class="form-control" id="reg-address" name="address" required autocomplete="street-address">
                </div>
                <div class="form-group col-sm-4">
                  <label for="reg-zip">ZIP code</label>
                  <input class="form-control" id="reg-zip" name="zipcode" required autocomplete="postal-code">
                </div>
              </div>
              <button type="submit" class="btn btn-pink btn-block">Create account</button>
            </form>
            <p class="text-center mt-3 mb-0">Already have an account? <a href="#" data-switch-modal="#loginModal">Log in</a></p>
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------- badges ---------- */
  function setBadge(name, count) {
    document.querySelectorAll(`[data-badge="${name}"]`).forEach((el) => {
      el.textContent = count > 99 ? '99+' : count;
      el.classList.toggle('d-none', count === 0);
    });
  }
  const updateCartBadge = () => setBadge('cart', Shop.cart.count());
  const updateWishBadge = () => setBadge('wishlist', Shop.wishlist.items().length);

  /* ---------- auth ---------- */
  const USER_KEY = 'pinkshop.user';
  Shop.user = () => (Shop.api.getToken() ? Shop.readJSON(USER_KEY, null) : null);

  function renderAccount() {
    const slot = document.getElementById('account-slot');
    if (!slot) return;
    const user = Shop.user();
    if (user) {
      const name = user.firstName || (user.email || 'Account').split('@')[0];
      slot.innerHTML = `
        <div class="dropdown">
          <button class="btn btn-nav dropdown-toggle" type="button" id="userMenu" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
            <i class="fas fa-user-circle mr-1" aria-hidden="true"></i><span class="d-none d-sm-inline">${esc(name)}</span>
          </button>
          <div class="dropdown-menu dropdown-menu-right" aria-labelledby="userMenu">
            <span class="dropdown-item-text small text-muted">${esc(user.email || '')}</span>
            ${user.verified === false ? '<span class="dropdown-item-text small text-warning"><i class="fas fa-exclamation-triangle mr-1"></i>Email not verified</span>' : ''}
            <div class="dropdown-divider"></div>
            <button class="dropdown-item" type="button" id="logout-btn"><i class="fas fa-sign-out-alt mr-2"></i>Log out</button>
          </div>
        </div>`;
      slot.querySelector('#logout-btn').addEventListener('click', () => {
        Shop.api.signOut();
        localStorage.removeItem(USER_KEY);
        window.dispatchEvent(new CustomEvent('auth:change'));
        Shop.toast('You have been logged out.', 'info');
      });
    } else {
      slot.innerHTML = `<button class="btn btn-nav" type="button" data-toggle="modal" data-target="#loginModal">
        <i class="fas fa-user mr-1" aria-hidden="true"></i><span class="d-none d-sm-inline">Log in</span></button>`;
    }
  }

  async function refreshProfile() {
    if (!Shop.api.getToken()) return;
    try {
      const user = await Shop.api.getProfile();
      Shop.writeJSON(USER_KEY, user);
    } catch (e) {
      if (e.status === 401) localStorage.removeItem(USER_KEY);
    }
    renderAccount();
  }

  function showError(form, message) {
    const box = form.parentElement.querySelector('[data-error]');
    box.textContent = message;
    box.classList.toggle('d-none', !message);
  }

  function setBusy(button, busy, label) {
    if (busy) {
      button.dataset.label = button.innerHTML;
      button.disabled = true;
      button.innerHTML = `<span class="spinner-border spinner-border-sm mr-2" aria-hidden="true"></span>${label}`;
    } else {
      button.disabled = false;
      button.innerHTML = button.dataset.label || button.innerHTML;
    }
  }

  function validate(form) {
    form.classList.add('was-validated');
    if (!form.checkValidity()) {
      const first = form.querySelector(':invalid');
      if (first) first.focus();
      showError(form, 'Please fill in all fields correctly.');
      return false;
    }
    return true;
  }

  async function onLogin(e) {
    e.preventDefault();
    const form = e.target;
    showError(form, '');
    if (!validate(form)) return;
    const button = form.querySelector('[type="submit"]');
    setBusy(button, true, 'Logging in…');
    try {
      const data = await Shop.api.signIn(form.email.value.trim(), form.password.value);
      Shop.writeJSON(USER_KEY, data.user || { email: form.email.value.trim() });
      await refreshProfile();
      $('#loginModal').modal('hide');
      form.reset();
      form.classList.remove('was-validated');
      window.dispatchEvent(new CustomEvent('auth:change'));
      Shop.toast(`Welcome back${Shop.user() && Shop.user().firstName ? ', ' + Shop.user().firstName : ''}!`);
    } catch (err) {
      showError(form, err.message);
    } finally {
      setBusy(button, false);
    }
  }

  async function onRegister(e) {
    e.preventDefault();
    const form = e.target;
    showError(form, '');
    if (!validate(form)) return;
    const button = form.querySelector('[type="submit"]');
    setBusy(button, true, 'Creating account…');
    const v = (name) => form[name].value.trim();
    const user = {
      firstName: v('firstName'),
      lastName: v('lastName'),
      email: v('email'),
      password: form.password.value,
      age: Number(v('age')),
      gender: v('gender'),
      phone: v('phone'),
      address: v('address'),
      zipcode: v('zipcode'),
      avatar: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(v('firstName') + ' ' + v('lastName'))}`,
    };
    try {
      await Shop.api.signUp(user);
      // Log straight in with the new account.
      await Shop.api.signIn(user.email, user.password);
      Shop.writeJSON(USER_KEY, { firstName: user.firstName, email: user.email });
      await refreshProfile();
      $('#registerModal').modal('hide');
      form.reset();
      form.classList.remove('was-validated');
      window.dispatchEvent(new CustomEvent('auth:change'));
      Shop.toast(`Welcome to PinkShop, ${user.firstName}! Check your inbox to verify your email.`);
    } catch (err) {
      showError(form, err.message);
    } finally {
      setBusy(button, false);
    }
  }

  function bindModals() {
    document.getElementById('login-form').addEventListener('submit', onLogin);
    document.getElementById('register-form').addEventListener('submit', onRegister);

    document.addEventListener('click', (e) => {
      const sw = e.target.closest('[data-switch-modal]');
      if (sw) {
        e.preventDefault();
        const current = $(sw.closest('.modal'));
        current.one('hidden.bs.modal', () => $(sw.dataset.switchModal).modal('show'));
        current.modal('hide');
      }
      const toggle = e.target.closest('[data-toggle-password]');
      if (toggle) {
        const input = document.getElementById(toggle.dataset.togglePassword);
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        toggle.querySelector('i').className = show ? 'far fa-eye-slash' : 'far fa-eye';
      }
    });

    $('.modal').on('shown.bs.modal', function () {
      const first = this.querySelector('input');
      if (first) first.focus();
    });
  }

  function bindSearch() {
    const form = document.getElementById('nav-search');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = form.q.value.trim();
      if (page === 'home' && Shop.home) {
        Shop.home.search(q);
      } else {
        location.href = `index.html${q ? '?q=' + encodeURIComponent(q) : ''}#products-section`;
      }
    });
  }

  /* ---------- boot ---------- */
  document.getElementById('site-header').innerHTML = headerHtml();
  document.getElementById('site-footer').innerHTML = footerHtml();
  document.body.insertAdjacentHTML('beforeend', modalsHtml());

  renderAccount();
  bindModals();
  bindSearch();
  updateCartBadge();
  updateWishBadge();
  refreshProfile();

  window.addEventListener('cart:change', updateCartBadge);
  window.addEventListener('wishlist:change', updateWishBadge);
  window.addEventListener('auth:change', renderAccount);

  /** Opens the login modal (used when an action needs an account). */
  Shop.requireLogin = function (message) {
    if (Shop.user()) return true;
    if (message) Shop.toast(message, 'info');
    $('#loginModal').modal('show');
    return false;
  };
})(window.Shop = window.Shop || {});
