const day = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const full = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

export const formatDay = (date) => day.format(new Date(date));
export const formatDate = (date) => full.format(new Date(date));

export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHTML = (text) => String(text ?? '').replace(/[&<>"']/g, (char) => entities[char]);

export const describeOptions = ({ colour, size }) =>
  [colour, size && `Size ${size}`].filter(Boolean).join(', ');
