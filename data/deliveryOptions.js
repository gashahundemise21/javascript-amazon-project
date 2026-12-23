export const deliveryOptions = [
  { id: 'standard', name: 'Standard', workingDays: 7, priceCents: 0 },
  { id: 'fast', name: 'Fast', workingDays: 3, priceCents: 499 },
  { id: 'next-day', name: 'Next working day', workingDays: 1, priceCents: 999 }
];

export function getDeliveryOption(id) {
  return deliveryOptions.find((option) => option.id === id) ?? deliveryOptions[0];
}

export function getDeliveryDate(option, from = new Date()) {
  const date = new Date(from);
  let left = option.workingDays;
  while (left > 0) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0 && date.getDay() !== 6) left--;
  }
  return date;
}
