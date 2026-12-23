import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

const store = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, String(value))
  }
});

const { products } = await import('../data/products.js');
const cart = await import('../data/cart.js');
const catalog = await import('../data/catalog.js');
const { getDeliveryDate, getDeliveryOption } = await import('../data/deliveryOptions.js');
const { placeOrder, getOrders, getStep } = await import('../data/orders.js');

const socks = 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6';
const ball = '15b6fc6f-327a-4ec4-896f-486349e85a3d';

beforeEach(() => store.clear());

test('adding the same product twice increases its quantity', () => {
  cart.addToCart({ productId: socks, quantity: 2 });
  cart.addToCart({ productId: socks });
  assert.equal(cart.getCart().length, 1);
  assert.equal(cart.getCartQuantity(), 3);
});

test('different sizes are separate lines and quantity is capped', () => {
  cart.addToCart({ productId: socks, size: 'M', quantity: 9 });
  cart.addToCart({ productId: socks, size: 'M', quantity: 9 });
  cart.addToCart({ productId: socks, size: 'L' });
  assert.deepEqual(cart.getCart().map((line) => line.quantity), [10, 1]);
});

test('carts saved by the old version are repaired', () => {
  store.set('cart', JSON.stringify([
    { productId: socks, quantity: 2 }, { id: socks, quantity: 1 }, { id: 'gone', quantity: 1 }, null
  ]));
  assert.equal(cart.getCart().length, 1);
  assert.equal(cart.getCartQuantity(), 3);
});

test('unreadable saved data gives an empty cart', () => {
  store.set('cart', '{oops');
  assert.deepEqual(cart.getCart(), []);
});

test('totals include shipping and tax', () => {
  cart.addToCart({ productId: socks, quantity: 2 });
  cart.addToCart({ productId: ball });
  cart.updateLine(cart.lineKey({ productId: ball }), { deliveryOptionId: 'fast' });
  assert.deepEqual(cart.getTotals(), {
    itemsCents: 4275, shippingCents: 499, taxCents: 477, totalCents: 5251
  });
});

test('delivery skips weekends', () => {
  const friday = new Date(2026, 11, 18, 12);
  assert.equal(getDeliveryDate(getDeliveryOption('next-day'), friday).getDate(), 21);
});

test('placing an order stores it, empties the cart and tracks by date', () => {
  cart.addToCart({ productId: socks });
  const order = placeOrder({ name: 'Test' }, new Date(2026, 11, 14, 12));
  assert.equal(getOrders()[0].id, order.id);
  assert.equal(cart.getCart().length, 0);
  assert.equal(placeOrder({}), null);
  assert.equal(getStep(order, order.lines[0], new Date(2026, 11, 14, 13)), 0);
  assert.equal(getStep(order, order.lines[0], new Date(2026, 11, 18)), 1);
  assert.equal(getStep(order, order.lines[0], new Date(2026, 11, 23, 9)), 2);
  assert.equal(getStep(order, order.lines[0], new Date(2027, 0, 1)), 3);
});

test('search matches every word and respects category', () => {
  assert.equal(catalog.searchProducts({ query: 'black toaster' }).length, 1);
  assert.equal(catalog.searchProducts({ query: 'toaster', category: 'shoes' }).length, 0);
});

test('every product has a category and every image exists', () => {
  for (const product of products) {
    assert.ok(catalog.categories.some(({ id }) => catalog.inCategory(product, id)), product.name);
    for (const { image } of [product, ...catalog.getColours(product)]) assert.ok(existsSync(image), image);
  }
});
