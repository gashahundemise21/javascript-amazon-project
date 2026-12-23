import { categories, getProduct, getImage } from '../../data/catalog.js';
import {
  getCart, getCartQuantity, getTotals, lineKey, updateLine, removeFromCart, MAX_QUANTITY
} from '../../data/cart.js';
import { formatCurrency } from './money.js';
import { escapeHTML, describeOptions, plural } from './format.js';

const icon = (path) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const icons = {
  search: icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),
  orders: icon('<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="m4 7 8 4 8-4M12 11v10"/>'),
  cart: icon('<path d="M5 8h14l1 13H4z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/>'),
  close: icon('<path d="m6 6 12 12M18 6 6 18"/>')
};

// Replaces content without losing keyboard focus on the control that caused the change.
export function render(element, html) {
  const id = element.contains(document.activeElement) ? document.activeElement.id : '';
  element.innerHTML = html;
  if (id) document.getElementById(id)?.focus({ preventScroll: true });
}

export function quantityOptions(selected) {
  return Array.from({ length: MAX_QUANTITY }, (_, i) =>
    `<option value="${i + 1}" ${i + 1 === selected ? 'selected' : ''}>${i + 1}</option>`).join('');
}

export function emptyState(title, text) {
  return `
    <div class="empty">
      <h2>${title}</h2>
      <p>${text}</p>
      <a class="button" href="index.html#products">Browse products</a>
    </div>`;
}

// One cart line, shared by the cart drawer and the checkout page.
export function cartLineHTML(line, prefix, extra = '') {
  const product = getProduct(line.productId);
  const key = escapeHTML(lineKey(line));
  const link = `product.html?id=${product.id}`;
  return `
    <article class="cart-line" data-key="${key}">
      <a class="thumb" href="${link}" tabindex="-1" aria-hidden="true"><img src="${getImage(product, line.colour)}" alt=""></a>
      <div class="cart-line-body">
        <div class="cart-line-top">
          <a href="${link}">${escapeHTML(product.name)}</a>
          <strong>${formatCurrency(product.priceCents * line.quantity)}</strong>
        </div>
        <p class="small muted">${escapeHTML(describeOptions(line))}</p>
        <div class="cart-line-controls">
          <label>Qty <select id="${prefix}-qty-${key}" class="js-line-quantity">${quantityOptions(line.quantity)}</select></label>
          <button type="button" class="text-button js-line-remove" aria-label="Remove ${escapeHTML(product.name)}">Remove</button>
        </div>
      </div>
      ${extra}
    </article>`;
}

export function handleCartLines(element) {
  const keyOf = (target) => target.closest('[data-key]').dataset.key;
  element.addEventListener('change', (event) => {
    if (event.target.matches('.js-line-quantity')) {
      updateLine(keyOf(event.target), { quantity: Number(event.target.value) });
    }
  });
  element.addEventListener('click', (event) => {
    const button = event.target.closest('.js-line-remove');
    if (!button) return;
    removeFromCart(keyOf(button));
    element.focus({ preventScroll: true });
  });
}

const drawer = document.createElement('dialog');
drawer.className = 'drawer';
drawer.setAttribute('aria-labelledby', 'drawer-title');
drawer.innerHTML = `
  <div class="drawer-head">
    <h2 id="drawer-title"></h2>
    <button type="button" class="icon-button js-drawer-close" aria-label="Close cart">${icons.close}</button>
  </div>
  <div class="drawer-lines" tabindex="-1"></div>
  <div class="drawer-foot"></div>`;

const updateCart = () => {
  const cart = getCart();
  const quantity = getCartQuantity(cart);
  document.querySelector('.js-cart-quantity').textContent = quantity;
  document.querySelector('.js-cart-button').setAttribute('aria-label', `Cart, ${plural(quantity, 'item')}`);
  drawer.querySelector('#drawer-title').textContent = quantity ? `Your cart (${quantity})` : 'Your cart';
  render(drawer.querySelector('.drawer-lines'), cart.length
    ? cart.map((line) => cartLineHTML(line, 'drawer')).join('')
    : '<p class="muted drawer-empty">Your cart is empty.</p>');
  drawer.querySelector('.drawer-foot').innerHTML = cart.length ? `
    <div class="drawer-total"><span>Subtotal</span><strong>${formatCurrency(getTotals(cart).itemsCents)}</strong></div>
    <p class="small muted">Delivery and tax are added at checkout.</p>
    <a class="button button-wide" href="checkout.html">Go to checkout</a>` : '';
};

export function openCart() {
  if (!drawer.open) drawer.showModal();
}

export function setupLayout() {
  const params = new URLSearchParams(location.search);
  document.querySelector('.js-header').innerHTML = `
    <div class="wrap header-inner">
      <a class="logo" href="index.html">Commerce</a>
      <form class="search js-search" action="index.html" role="search">
        <input id="search" type="search" name="q" placeholder="Search products" aria-label="Search products" value="${escapeHTML(params.get('q'))}">
        <button aria-label="Search">${icons.search}</button>
      </form>
      <a class="header-link" href="orders.html" aria-label="Orders">${icons.orders}<span>Orders</span></a>
      <button type="button" class="header-link js-cart-button">${icons.cart}<span>Cart</span><b class="js-cart-quantity">0</b></button>
    </div>`;
  document.querySelector('.js-footer').innerHTML = `
    <div class="wrap footer-inner">
      <div><a class="logo" href="index.html">Commerce</a><p>A demo store. Orders are saved in this browser only.</p></div>
      <nav aria-label="Categories">${categories.map(({ id, name }) => `<a href="index.html?category=${id}">${name}</a>`).join('')}</nav>
      <nav aria-label="Your account"><a href="orders.html">Your orders</a><a href="checkout.html">Checkout</a></nav>
    </div>`;
  document.body.append(drawer);

  document.querySelector('.js-cart-button').addEventListener('click', openCart);
  drawer.addEventListener('click', (event) => {
    if (event.target === drawer || event.target.closest('.js-drawer-close')) drawer.close();
  });
  handleCartLines(drawer.querySelector('.drawer-lines'));
  window.addEventListener('cartchange', updateCart);
  // Keep other open tabs, and pages restored with the back button, up to date.
  window.addEventListener('storage', () => window.dispatchEvent(new Event('cartchange')));
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) window.dispatchEvent(new Event('cartchange'));
  });
  updateCart();
}
