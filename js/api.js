/* Thin client for the EverREST API (https://api.everrest.educata.dev). */
(function (Shop) {
  'use strict';

  const BASE_URL = 'https://api.everrest.educata.dev';
  const TOKEN_KEY = 'pinkshop.token';

  const ERROR_MESSAGES = {
    'errors.incorrect_email_or_password': 'Incorrect email or password.',
    'errors.user_already_exists': 'An account with this email already exists.',
    'errors.email_in_use': 'An account with this email already exists.',
    'errors.invalid_email': 'Please enter a valid email address.',
    'errors.password_too_short': 'Password must be at least 8 characters.',
    'errors.password_too_long': 'Password must be at most 30 characters.',
    'errors.invalid_phone_number': 'Please enter a valid phone number, e.g. +995599123456.',
    'errors.invalid_zipcode': 'Please enter a valid ZIP code.',
    'errors.invalid_age': 'Please enter a valid age.',
    'errors.token_expired': 'Your session has expired. Please log in again.',
    'errors.invalid_token': 'Your session has expired. Please log in again.',
    'errors.user_not_verified': 'Please verify your email address first (check your inbox).',
    'errors.product_not_found': 'This product could not be found.',
  };

  class ApiError extends Error {
    constructor(message, status, keys = []) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
      this.keys = keys;
    }
  }

  function humanize(key) {
    if (ERROR_MESSAGES[key]) return ERROR_MESSAGES[key];
    const text = String(key).replace(/^errors\./, '').replace(/_/g, ' ');
    return text.charAt(0).toUpperCase() + text.slice(1) + '.';
  }

  const getToken = () => localStorage.getItem(TOKEN_KEY);
  const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

  async function request(path, { method = 'GET', body, auth = false, params } = {}) {
    const url = new URL(BASE_URL + path);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
      });
    }

    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (auth) {
      const token = getToken();
      if (!token) throw new ApiError('Please log in to continue.', 401);
      headers.Authorization = `Bearer ${token}`;
    }

    let res;
    try {
      res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
    } catch (e) {
      throw new ApiError('Network error — check your connection and try again.', 0);
    }

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const keys = (data && data.errorKeys) || [];
      const unique = [...new Set(keys.map(humanize))];
      const message = unique.length ? unique.join(' ') : (data && data.error) || `Request failed (${res.status}).`;
      if (res.status === 401 && auth) {
        setToken(null);
        window.dispatchEvent(new CustomEvent('auth:change'));
      }
      throw new ApiError(message, res.status, keys);
    }
    return data;
  }

  Shop.api = {
    ApiError,
    getToken,

    /** Search/filter/sort/paginate products, all on the server. */
    searchProducts({ page = 1, pageSize = 12, keywords, categoryId, brand, rating, priceMin, priceMax, sortBy, sortDirection } = {}) {
      return request('/shop/products/search', {
        params: {
          page_index: page,
          page_size: pageSize,
          keywords,
          category_id: categoryId,
          brand,
          rating,
          price_min: priceMin,
          price_max: priceMax,
          sort_by: sortBy,
          sort_direction: sortDirection,
        },
      });
    },
    getProduct: (id) => request(`/shop/products/id/${encodeURIComponent(id)}`),
    getCategories: () => request('/shop/products/categories'),
    getBrands: () => request('/shop/products/brands'),
    rateProduct: (productId, rate) => request('/shop/products/rate', { method: 'POST', auth: true, body: { productId, rate } }),

    async signIn(email, password) {
      const data = await request('/auth/sign_in', { method: 'POST', body: { email, password } });
      const token = data && (data.access_token || data.accessToken || data.token);
      if (!token) throw new ApiError('Login failed: no token returned.', 500);
      setToken(token);
      return data;
    },
    signUp: (user) => request('/auth/sign_up', { method: 'POST', body: user }),
    getProfile: () => request('/auth', { auth: true }),
    signOut() {
      const token = getToken();
      setToken(null);
      if (token) {
        fetch(`${BASE_URL}/auth/sign_out`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
      }
    },
  };
})(window.Shop = window.Shop || {});
