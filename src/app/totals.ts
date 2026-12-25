export interface TotalLine {
  price: number;
  quantity: number;
}
export function calculateTotal(lines: TotalLine[], discount = 0): number {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  return Math.max(0, Math.round((subtotal - Math.max(0, discount)) * 100) / 100);
}
