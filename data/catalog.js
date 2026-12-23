import { products } from './products.js';

export const categories = [
  { id: 'clothing', name: 'Clothing', keywords: ['apparel'] },
  { id: 'shoes', name: 'Shoes', keywords: ['footwear'] },
  { id: 'accessories', name: 'Accessories', keywords: ['accessories', 'jewelry', 'hats'] },
  { id: 'kitchen', name: 'Kitchen', keywords: ['kitchen'] },
  { id: 'home', name: 'Bed and bath', keywords: ['bathroom', 'bedroom', 'home'] },
  { id: 'sports', name: 'Sports', keywords: ['sports', 'running shoes'] }
];

// Default image file name -> colours available in images/products/variations.
const colours = {
  'adults-plain-cotton-tshirt-2-pack-teal': ['teal', 'black', 'red'],
  'plain-hooded-fleece-sweatshirt-yellow': ['yellow', 'teal'],
  'round-sunglasses-black': ['black', 'gold'],
  'men-slim-fit-summer-shorts-gray': ['gray', 'beige', 'black'],
  'women-stretch-popover-hoodie-black': ['black', 'blue', 'gray'],
  'women-knit-ballet-flat-black': ['black', 'gray', 'leopard'],
  'men-golf-polo-t-shirt-blue': ['blue', 'black', 'red'],
  'men-chino-pants-beige': ['beige', 'green', 'black'],
  'men-athletic-shoes-green': ['green', 'black'],
  'men-navigator-sunglasses-brown': ['brown', 'silver'],
  'women-french-terry-fleece-jogger-camo': ['camo', 'gray'],
  'men-cozy-fleece-zip-up-hoodie-red': ['red', 'black']
};

const oneSize = ['socks', 'hats'];

export function getProduct(id) {
  return products.find((product) => product.id === id);
}

export function inCategory(product, categoryId) {
  const category = categories.find(({ id }) => id === categoryId);
  return !category || category.keywords.some((word) => product.keywords.includes(word));
}

export function getColours(product) {
  const file = product.image.split('/').pop().replace(/\.\w+$/, '');
  const base = file.slice(0, file.lastIndexOf('-'));
  return (colours[file] ?? []).map((name) => ({
    name: name[0].toUpperCase() + name.slice(1),
    image: `images/products/variations/${base}-${name}.jpg`
  }));
}

export function getSizes(product) {
  const has = (word) => product.keywords.includes(word);
  if (oneSize.some(has)) return [];
  if (has('footwear')) {
    return has('womens') ? ['5', '6', '7', '8', '9', '10'] : ['7', '8', '9', '10', '11', '12'];
  }
  return has('apparel') ? ['S', 'M', 'L', 'XL', 'XXL'] : [];
}

export function getImage(product, colour) {
  return getColours(product).find(({ name }) => name === colour)?.image ?? product.image;
}

export function searchProducts({ query = '', category = '', sort = '' } = {}) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = products.filter((product) => {
    const text = [product.name, ...product.keywords].join(' ').toLowerCase();
    return inCategory(product, category) && words.every((word) => text.includes(word));
  });
  const order = {
    'price-low': (a, b) => a.priceCents - b.priceCents,
    'price-high': (a, b) => b.priceCents - a.priceCents,
    rating: (a, b) => b.rating.stars - a.rating.stars || b.rating.count - a.rating.count
  }[sort];
  return order ? found.sort(order) : found;
}
