import { load, save } from './storage.js';
import { getCart, getTotals, clearCart } from './cart.js';
import { getProduct, getImage } from './catalog.js';
import { getDeliveryOption, getDeliveryDate } from './deliveryOptions.js';

export const orderSteps = ['Preparing', 'Shipped', 'Out for delivery', 'Delivered'];

export function getOrders() {
  const orders = load('orders', []);
  return Array.isArray(orders) ? orders : [];
}

export function getOrder(id) {
  return getOrders().find((order) => order.id === id);
}

function createOrderId() {
  const letters = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return 'CM-' + [...bytes].map((byte) => letters[byte % letters.length]).join('');
}

// Orders keep their own copy of names and prices, so later catalogue changes don't alter them.
export function placeOrder(address, now = new Date()) {
  const cart = getCart();
  if (!cart.length) return null;
  const order = {
    id: createOrderId(),
    placedAt: now.toISOString(),
    address,
    totals: getTotals(cart),
    lines: cart.map((line) => {
      const product = getProduct(line.productId);
      const option = getDeliveryOption(line.deliveryOptionId);
      return {
        ...line,
        name: product.name,
        image: getImage(product, line.colour),
        priceCents: product.priceCents,
        deliveryAt: getDeliveryDate(option, now).toISOString()
      };
    })
  };
  save('orders', [order, ...getOrders()]);
  clearCart();
  return order;
}

// There is no courier behind this demo, so progress is worked out from the dates.
export function getStep(order, line, now = new Date()) {
  const start = new Date(order.placedAt);
  const end = new Date(line.deliveryAt);
  if (now >= end) return 3;
  if (now.toDateString() === end.toDateString()) return 2;
  return (now - start) / (end - start) >= 0.3 ? 1 : 0;
}
