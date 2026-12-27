export function formatMoney(amount: number): string {
  return `${String(amount).replace(/\B(?=(\d{3})+$)/g, ' ')} so'm`;
}

// A price of 0 means that the specialist has not stated one.
export function formatPrice(price: number): string {
  return price === 0 ? 'Narxi kelishiladi' : formatMoney(price);
}
