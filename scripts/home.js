import { categories, searchProducts } from '../data/catalog.js';
import { addToCart } from '../data/cart.js';
import { setupLayout, openCart } from './utils/layout.js';
import { productCardHTML, handleAddButtons } from './utils/productCard.js';
import { escapeHTML, plural } from './utils/format.js';

setupLayout();

const find = (selector) => document.querySelector(selector);
const grid = find('.js-product-grid');
const searchInput = find('#search');
const sortSelect = find('.js-sort');

function readURL() {
  const params = new URLSearchParams(location.search);
  const category = params.get('category') ?? '';
  return {
    query: (params.get('q') ?? '').trim(),
    category: categories.some(({ id }) => id === category) ? category : '',
    sort: params.get('sort') ?? ''
  };
}

function urlFor({ query, category, sort }) {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (category) params.set('category', category);
  if (sort) params.set('sort', sort);
  return params.size ? `index.html?${params}` : 'index.html';
}

function renderPage() {
  const state = readURL();
  const found = searchProducts(state);
  const category = categories.find(({ id }) => id === state.category);

  find('.js-hero').hidden = Boolean(state.query || category);
  find('.js-list-title').textContent = state.query
    ? `Results for “${state.query}”${category ? ` in ${category.name}` : ''}`
    : category?.name ?? 'All products';
  find('.js-list-count').textContent = plural(found.length, 'product');
  sortSelect.value = state.sort;
  if (sortSelect.selectedIndex < 0) sortSelect.value = '';

  find('.js-chips').innerHTML = [{ id: '', name: 'All' }, ...categories].map(({ id, name }) => `
    <a href="${escapeHTML(urlFor({ ...state, category: id }))}" data-category="${id}" ${id === state.category ? 'aria-current="true"' : ''}>${name}</a>`).join('');
  grid.innerHTML = found.length ? found.map(productCardHTML).join('') : `
    <div class="empty">
      <h3>No products match</h3>
      <p>Check the spelling or try a broader word, such as “kitchen”.</p>
      <a class="button" href="index.html">Show all products</a>
    </div>`;
}

function update(changes, method = 'pushState') {
  history[method](null, '', urlFor({ ...readURL(), ...changes }));
  renderPage();
}

searchInput.addEventListener('input', () => update({ query: searchInput.value.trim() }, 'replaceState'));
find('.js-search').addEventListener('submit', (event) => {
  event.preventDefault();
  update({ query: searchInput.value.trim() }, 'replaceState');
  find('#products').scrollIntoView();
});
sortSelect.addEventListener('change', () => update({ sort: sortSelect.value }));
find('.js-chips').addEventListener('click', (event) => {
  const chip = event.target.closest('[data-category]');
  if (!chip || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  update({ category: chip.dataset.category });
  find(`[data-category="${chip.dataset.category}"]`).focus({ preventScroll: true });
});
window.addEventListener('popstate', () => {
  searchInput.value = readURL().query;
  renderPage();
});
handleAddButtons(grid, (productId) => {
  addToCart({ productId });
  openCart();
});

renderPage();
