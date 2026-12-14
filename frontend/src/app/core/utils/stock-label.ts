export function getStockLabel(qty: number): string | null {
  if (qty === 0) {
    return 'Out of stock';
  }
  return qty <= 3 ? `Only ${qty} left` : null;
}
