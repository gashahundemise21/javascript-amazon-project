import { products } from '../data/products.js';
import { categories, getProduct, getColours, getSizes, getImage, inCategory } from '../data/catalog.js';
import { addToCart } from '../data/cart.js';
import { deliveryOptions, getDeliveryDate } from '../data/deliveryOptions.js';
import { setupLayout, openCart, emptyState, quantityOptions } from './utils/layout.js';
import { productCardHTML, ratingHTML, handleAddButtons } from './utils/productCard.js';
import { formatCurrency } from './utils/money.js';
import { escapeHTML, formatDay } from './utils/format.js';

setupLayout();

const page = document.querySelector('.js-product');
const product = getProduct(new URLSearchParams(location.search).get('id'));

if (product) showProduct();
else page.innerHTML = emptyState('Product not found', 'This product may have been removed, or the link is incomplete.');

function choices(legend, name, values, selected) {
  if (!values.length) return '';
  return `
    <fieldset class="choices">
      <legend>${legend}</legend>
      ${values.map((value) => `
        <label><input type="radio" id="${name}-${value}" name="${name}" value="${value}" required ${value === selected ? 'checked' : ''}><span>${value}</span></label>`).join('')}
    </fieldset>`;
}

function showProduct() {
  const colours = getColours(product).map(({ name }) => name);
  const sizes = getSizes(product);
  const category = categories.find(({ id }) => inCategory(product, id));
  const related = products.filter((item) => item !== product && inCategory(item, category.id)).slice(0, 4);

  document.title = `${product.name} - Commerce`;
  page.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">All products</a> / <a href="index.html?category=${category.id}">${category.name}</a></nav>
    <div class="product">
      <div class="product-image"><img class="js-product-image" src="${getImage(product, colours[0])}" alt="${escapeHTML(product.name)}"></div>
      <form class="js-product-form">
        <h1>${escapeHTML(product.name)}</h1>
        ${ratingHTML(product.rating)}
        <p class="product-price">${formatCurrency(product.priceCents)}</p>
        ${choices('Colour', 'colour', colours, colours[0])}
        ${choices('Size', 'size', sizes)}
        ${product.sizeChartLink ? `<p><a href="${product.sizeChartLink}" target="_blank" rel="noopener">View size chart</a></p>` : ''}
        <div class="buy">
          <label>Quantity <select id="quantity" name="quantity">${quantityOptions(1)}</select></label>
          <button class="button">Add to cart</button>
        </div>
        <ul class="delivery-list">
          ${deliveryOptions.map((option) => `
            <li><span><strong>${option.name}</strong><br>By ${formatDay(getDeliveryDate(option))}</span><span>${option.priceCents ? formatCurrency(option.priceCents) : 'Free'}</span></li>`).join('')}
        </ul>
      </form>
    </div>
    ${related.length ? `
      <section class="related">
        <h2>More in ${category.name.toLowerCase()}</h2>
        <div class="product-grid">${related.map(productCardHTML).join('')}</div>
      </section>` : ''}`;

  const form = page.querySelector('.js-product-form');
  form.addEventListener('change', (event) => {
    if (event.target.name === 'colour') {
      page.querySelector('.js-product-image').src = getImage(product, event.target.value);
    }
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    addToCart({
      productId: product.id,
      colour: data.get('colour') ?? '',
      size: data.get('size') ?? '',
      quantity: Number(data.get('quantity'))
    });
    openCart();
  });
  handleAddButtons(page, (productId) => {
    addToCart({ productId });
    openCart();
  });
}
