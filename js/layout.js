/* Shared header, footer and auth modals, rendered once for every page. */
(function (Shop) {
  'use strict';

  const { esc } = Shop;
  const page = document.body.dataset.page;

  const params = new URLSearchParams(location.search);
  const navKey = page === 'home' ? ({ 1: 'laptops', 2: 'phones' }[params.get('category')] || 'home') : page;

  function navLink(href, label, key) {
    const active = key === navKey;
    return `<li class="nav-item"><a class="nav-link ${active ? 'active' : ''}" href="${href}" ${active ? 'aria-current="page"' : ''}>${label}</a></li>`;
  }

  function headerHtml() {
    const q = new URLSearchParams(location.search).get('q') || '';
    return `
    <a class="skip-link" href="#main">Skip to content</a>
    <div class="announce">Free delivery on every order · Use code <strong>PINK10</strong> for 10% off</div>
    <nav class="navbar navbar-expand-lg site-nav" aria-label="Main">
      <div class="container">
        <a class="brand" href="index.html"><span class="brand-mark"><i class="fas fa-shopping-bag" aria-hidden="true"></i></span>PinkShop</a>
        <div class="nav-actions order-lg-3">
          <button type="button" class="nav-icon" id="theme-toggle" aria-label="Switch to dark mode"><i class="fas fa-moon" aria-hidden="true"></i></button>
          <a class="nav-icon" href="wishlist.html" aria-label="Wishlist">
            <i class="far fa-heart" aria-hidden="true"></i><span class="nav-badge d-none" data-badge="wishlist">0</span>
          </a>
          <a class="nav-icon" href="cart.html" aria-label="Cart">
            <i class="fas fa-shopping-bag" aria-hidden="true"></i><span class="nav-badge d-none" data-badge="cart">0</span>
          </a>
          <div id="account-slot"></div>
          <button class="navbar-toggler ml-1" type="button" data-toggle="collapse" data-target="#mainNav"
                  aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
            <i class="fas fa-bars" aria-hidden="true"></i>
          </button>
        </div>
        <div class="collapse navbar-collapse order-lg-2" id="mainNav">
          <ul class="navbar-nav mr-lg-3">
            ${navLink('index.html', 'Home', 'home')}
            ${navLink('index.html#products-section', 'Shop', 'shop')}
            ${navLink('index.html?category=1#products-section', 'Laptops', 'laptops')}
            ${navLink('index.html?category=2#products-section', 'Phones', 'phones')}
          </ul>
          <form id="nav-search" class="nav-search ml-lg-auto mr-lg-2" role="search">
            <i class="fas fa-search search-icon" aria-hidden="true"></i>
            <label for="nav-search-input" class="sr-only">Search products</label>
            <input id="nav-search-input" type="search" name="q" class="form-control" placeholder="Search laptops, phones…" value="${esc(q)}" autocomplete="off">
            <button type="submit">Search</button>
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
          <div class="col-lg-5 mb-4">
            <a class="brand mb-3" href="index.html"><span class="brand-mark"><i class="fas fa-shopping-bag" aria-hidden="true"></i></span>PinkShop</a>
            <p>Laptops and phones from the brands you love — hand-picked deals, free delivery and 30-day returns.</p>
          </div>
          <div class="col-6 col-lg-2 offset-lg-1 mb-4">
            <h2 class="footer-title">Shop</h2>
            <ul class="footer-links">
              <li><a href="index.html#products-section">All products</a></li>
              <li><a href="index.html?category=1#products-section">Laptops</a></li>
              <li><a href="index.html?category=2#products-section">Phones</a></li>
            </ul>
          </div>
          <div class="col-6 col-lg-2 mb-4">
            <h2 class="footer-title">Account</h2>
            <ul class="footer-links">
              <li><a href="cart.html">Cart</a></li>
              <li><a href="wishlist.html">Wishlist</a></li>
            </ul>
          </div>
          <div class="col-lg-2 mb-4">
            <h2 class="footer-title">We accept</h2>
            <div class="pay-icons" aria-label="Visa, Mastercard, Apple Pay, Google Pay">
              <i class="fab fa-cc-visa" aria-hidden="true"></i><i class="fab fa-cc-mastercard" aria-hidden="true"></i>
              <i class="fab fa-apple-pay" aria-hidden="true"></i><i class="fab fa-google-pay" aria-hidden="true"></i>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <span>&copy; ${new Date().getFullYear()} PinkShop. Demo store.</span>
          <span>Powered by the <a href="https://everrest.educata.dev" target="_blank" rel="noopener">EverREST API</a></span>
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
          <button class="nav-icon" type="button" id="userMenu" aria-label="Account menu" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
            <i class="fas fa-user-circle" aria-hidden="true"></i>
          </button>
          <div class="dropdown-menu dropdown-menu-right" aria-labelledby="userMenu">
            <span class="dropdown-item-text"><strong>${esc(name)}</strong><br><small class="text-muted">${esc(user.email || '')}</small></span>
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
        <i class="far fa-user d-sm-none" aria-hidden="true"></i><span class="d-none d-sm-inline">Sign in</span><span class="sr-only d-sm-none">Sign in</span></button>`;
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

  /* ---------- theme ---------- */
  function renderThemeToggle() {
    const btn = document.getElementById('theme-toggle');
    const dark = document.documentElement.dataset.theme === 'dark';
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.querySelector('i').className = dark ? 'fas fa-sun' : 'fas fa-moon';
  }
  function bindTheme() {
    renderThemeToggle();
    document.getElementById('theme-toggle').addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('pinkshop.theme', next);
      renderThemeToggle();
    });
  }

  /* ---------- boot ---------- */
  document.getElementById('site-header').innerHTML = headerHtml();
  document.getElementById('site-footer').innerHTML = footerHtml();
  document.body.insertAdjacentHTML('beforeend', modalsHtml());

  renderAccount();
  bindTheme();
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
