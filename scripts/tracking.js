import { getOrder, getStep, orderSteps } from '../data/orders.js';
import { setupLayout, emptyState } from './utils/layout.js';
import { escapeHTML, formatDay, describeOptions } from './utils/format.js';

setupLayout();

const page = document.querySelector('.js-tracking');
const params = new URLSearchParams(location.search);
const order = getOrder(params.get('order'));
const line = order?.lines[params.get('item') ?? 0];

if (!line) {
  page.innerHTML = emptyState('Package not found', 'Open your orders and choose “Track package” on an item.');
} else {
  const step = getStep(order, line);
  const { name, street, city, postcode, country } = order.address;
  page.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="orders.html">Your orders</a> / ${escapeHTML(order.id)}</nav>
    <h1>${step === 3 ? 'Delivered' : 'Arriving'} ${formatDay(line.deliveryAt)}</h1>
    <ol class="steps">
      ${orderSteps.map((label, index) => `<li class="${index <= step ? 'done' : ''}" ${index === step ? 'aria-current="step"' : ''}>${label}</li>`).join('')}
    </ol>
    <div class="tracking">
      <div class="product-image"><img src="${escapeHTML(line.image)}" alt=""></div>
      <div>
        <h2>${escapeHTML(line.name)}</h2>
        <p class="muted">${escapeHTML([describeOptions(line), `Quantity ${line.quantity}`].filter(Boolean).join(', '))}</p>
        <h3>Delivery address</h3>
        <address>${[name, street, `${city} ${postcode}`, country].map(escapeHTML).join('<br>')}</address>
        <p class="small muted">Demo tracking: progress is estimated from the order and delivery dates.</p>
      </div>
    </div>`;
}
