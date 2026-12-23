import { getOrders, getOrder, getStep, orderSteps } from '../data/orders.js';
import { getProduct } from '../data/catalog.js';
import { addToCart } from '../data/cart.js';
import { setupLayout, openCart, emptyState } from './utils/layout.js';
import { formatCurrency } from './utils/money.js';
import { escapeHTML, formatDate, formatDay, describeOptions } from './utils/format.js';

setupLayout();

const list = document.querySelector('.js-orders');
const orders = getOrders();
const placed = getOrder(new URLSearchParams(location.search).get('placed'));

if (placed) {
  document.querySelector('.js-confirmation').innerHTML = `
    <div class="confirmation" role="status">
      <h2>Thank you, ${escapeHTML(placed.address.name)}</h2>
      <p>Order ${escapeHTML(placed.id)} is placed. Follow each item below.</p>
    </div>`;
}

list.innerHTML = orders.length ? orders.map((order) => `
  <section class="order">
    <dl class="order-head">
      <div><dt>Placed</dt><dd>${formatDate(order.placedAt)}</dd></div>
      <div><dt>Total</dt><dd>${formatCurrency(order.totals.totalCents)}</dd></div>
      <div><dt>Deliver to</dt><dd>${escapeHTML(order.address.name)}, ${escapeHTML(order.address.city)}</dd></div>
      <div><dt>Order</dt><dd>${escapeHTML(order.id)}</dd></div>
    </dl>
    ${order.lines.map((line, index) => {
      const step = getStep(order, line);
      return `
        <article class="order-line">
          <span class="thumb"><img src="${escapeHTML(line.image)}" alt=""></span>
          <div>
            <h2>${escapeHTML(line.name)}</h2>
            <p class="small muted">${escapeHTML([describeOptions(line), `Quantity ${line.quantity}`].filter(Boolean).join(', '))}</p>
            <p><strong>${orderSteps[step]}</strong>, ${step === 3 ? 'delivered' : 'arriving'} ${formatDay(line.deliveryAt)}</p>
          </div>
          <div class="order-actions">
            <a class="button" href="tracking.html?order=${encodeURIComponent(order.id)}&amp;item=${index}">Track package</a>
            ${getProduct(line.productId) ? `<button type="button" class="button button-light js-buy-again" data-order="${escapeHTML(order.id)}" data-item="${index}">Buy again</button>` : ''}
          </div>
        </article>`;
    }).join('')}
  </section>`).join('') : emptyState('No orders yet', 'When you place an order, you can follow it here.');

list.addEventListener('click', (event) => {
  const button = event.target.closest('.js-buy-again');
  if (!button) return;
  const { productId, colour, size } = getOrder(button.dataset.order).lines[button.dataset.item];
  addToCart({ productId, colour, size });
  openCart();
});
