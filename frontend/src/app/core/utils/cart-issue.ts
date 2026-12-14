export function getCartIssue(isAvailable: boolean, stock: number, quantity: number): string | null {
  if (!isAvailable) {
    return 'This product is no longer available.';
  }
  if (stock === 0) {
    return 'Out of stock.';
  }
  return quantity > stock ? 'Not enough stock for this quantity.' : null;
}
