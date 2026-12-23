import { getColours, getSizes } from '../../data/catalog.js';
import { formatCurrency } from './money.js';
import { escapeHTML } from './format.js';

export function ratingHTML({ stars, count }) {
  return `
    <div class="rating">
      <img src="images/ratings/rating-${String(stars * 10).padStart(2, '0')}.png" alt="${stars} out of 5 stars">
      <span>${count.toLocaleString('en-US')}<span class="visually-hidden"> ratings</span></span>
    </div>`;
}

export function productCardHTML(product) {
  const link = `product.html?id=${product.id}`;
  const colours = getColours(product).length;
  const name = escapeHTML(product.name);
  return `
    <article class="card">
      <a class="card-image" href="${link}" tabindex="-1" aria-hidden="true"><img src="${product.image}" alt="" loading="lazy"></a>
      <h3><a href="${link}">${name}</a></h3>
      ${ratingHTML(product.rating)}
      <div class="card-foot">
        <div><strong>${formatCurrency(product.priceCents)}</strong>${colours ? `<span class="small muted">${colours} colours</span>` : ''}</div>
        ${colours || getSizes(product).length
          ? `<a class="button button-light" href="${link}" aria-label="Choose options for ${name}">Options</a>`
          : `<button type="button" class="button js-add-to-cart" data-product-id="${product.id}" aria-label="Add ${name} to cart">Add</button>`}
      </div>
    </article>`;
}

export function handleAddButtons(element, onAdd) {
  element.addEventListener('click', (event) => {
    const button = event.target.closest('.js-add-to-cart');
    if (button) onAdd(button.dataset.productId);
  });
}
