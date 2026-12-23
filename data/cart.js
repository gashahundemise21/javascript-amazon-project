import { load, save } from './storage.js';
import { getProduct } from './catalog.js';
import { getDeliveryOption } from './deliveryOptions.js';

export const MAX_QUANTITY = 10;
const TAX_RATE = 0.1;

const clamp = (quantity) => Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(quantity) || 1));

// The same product in another colour or size is a separate line.
export const lineKey = ({ productId, colour = '', size = '' }) => [productId, colour, size].join('|');

export function getCart() {
  const stored = load('cart', []);
  if (!Array.isArray(stored)) return [];
  const lines = new Map();
  for (const item of stored) {
    // Earlier versions saved some items under `id` instead of `productId`.
    const productId = item?.productId ?? item?.id;
    if (!getProduct(productId)) continue;
    const line = {
      productId,
      colour: item.colour ?? '',
      size: item.size ?? '',
      quantity: clamp(item.quantity),
      deliveryOptionId: getDeliveryOption(item.deliveryOptionId).id
    };
    const key = lineKey(line);
    const existing = lines.get(key);
    if (existing) existing.quantity = clamp(existing.quantity + line.quantity);
    else lines.set(key, line);
  }
  return [...lines.values()];
}

function saveCart(cart) {
  save('cart', cart);
  globalThis.dispatchEvent?.(new Event('cartchange'));
}

export function addToCart({ productId, colour = '', size = '', quantity = 1 }) {
  const cart = getCart();
  const key = lineKey({ productId, colour, size });
  const line = cart.find((item) => lineKey(item) === key);
  if (line) line.quantity = clamp(line.quantity + clamp(quantity));
  else cart.push({ productId, colour, size, quantity: clamp(quantity), deliveryOptionId: 'standard' });
  saveCart(cart);
}

export function updateLine(key, changes) {
  saveCart(getCart().map((line) => {
    if (lineKey(line) !== key) return line;
    const next = { ...line, ...changes };
    return { ...next, quantity: clamp(next.quantity) };
  }));
}

export function removeFromCart(key) {
  saveCart(getCart().filter((line) => lineKey(line) !== key));
}

export function clearCart() {
  saveCart([]);
}

export function getCartQuantity(cart = getCart()) {
  return cart.reduce((total, line) => total + line.quantity, 0);
}

export function getTotals(cart = getCart()) {
  let itemsCents = 0;
  let shippingCents = 0;
  for (const line of cart) {
    itemsCents += getProduct(line.productId).priceCents * line.quantity;
    shippingCents += getDeliveryOption(line.deliveryOptionId).priceCents;
  }
  const taxCents = Math.round((itemsCents + shippingCents) * TAX_RATE);
  return { itemsCents, shippingCents, taxCents, totalCents: itemsCents + shippingCents + taxCents };
}
