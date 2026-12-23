import { getCart, getCartQuantity, getTotals, lineKey, updateLine } from '../data/cart.js';
import { deliveryOptions, getDeliveryDate } from '../data/deliveryOptions.js';
import { placeOrder } from '../data/orders.js';
import { load, save } from '../data/storage.js';
import { setupLayout, render, cartLineHTML, handleCartLines, emptyState } from './utils/layout.js';
import { formatCurrency } from './utils/money.js';
import { escapeHTML, formatDay, plural } from './utils/format.js';

setupLayout();

const find = (selector) => document.querySelector(selector);
const summary = find('.js-order-summary');
const form = find('.js-address');

function deliveryHTML(line) {
  const key = escapeHTML(lineKey(line));
  return `
    <fieldset class="delivery">
      <legend class="visually-hidden">Delivery option</legend>
      ${deliveryOptions.map((option) => `
        <label>
          <input type="radio" class="js-delivery" id="delivery-${key}-${option.id}" name="delivery-${key}" value="${option.id}" ${option.id === line.deliveryOptionId ? 'checked' : ''}>
          <span><strong>${formatDay(getDeliveryDate(option))}</strong><br>${option.name}, ${option.priceCents ? formatCurrency(option.priceCents) : 'free'}</span>
        </label>`).join('')}
    </fieldset>`;
}

function renderPage() {
  const cart = getCart();
  find('.js-checkout').hidden = !cart.length;
  find('.js-empty').hidden = cart.length > 0;
  if (!cart.length) {
    find('.js-empty').innerHTML = emptyState('Your cart is empty', 'Add something to your cart and it will show up here.');
    return;
  }
  const totals = getTotals(cart);
  render(summary, cart.map((line) => cartLineHTML(line, 'checkout', deliveryHTML(line))).join(''));
  find('.js-payment-summary').innerHTML = `
    <div><dt>${plural(getCartQuantity(cart), 'item')}</dt><dd>${formatCurrency(totals.itemsCents)}</dd></div>
    <div><dt>Delivery</dt><dd>${totals.shippingCents ? formatCurrency(totals.shippingCents) : 'Free'}</dd></div>
    <div><dt>Estimated tax (10%)</dt><dd>${formatCurrency(totals.taxCents)}</dd></div>
    <div class="total"><dt>Total</dt><dd>${formatCurrency(totals.totalCents)}</dd></div>`;
}

summary.tabIndex = -1;
handleCartLines(summary);
summary.addEventListener('change', (event) => {
  if (event.target.matches('.js-delivery')) {
    updateLine(event.target.closest('[data-key]').dataset.key, { deliveryOptionId: event.target.value });
  }
});
window.addEventListener('cartchange', renderPage);

for (const [name, value] of Object.entries(load('address', {}))) {
  if (form.elements[name]) form.elements[name].value = value;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const address = Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, value.trim()]));
  const blank = Object.keys(address).find((name) => !address[name]);
  if (blank) {
    form.elements[blank].value = '';
    form.reportValidity();
    return;
  }
  save('address', address);
  const order = placeOrder(address);
  if (order) location.replace(`orders.html?placed=${order.id}`);
});

renderPage();
