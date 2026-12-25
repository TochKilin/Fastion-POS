import { describe, expect, it, beforeEach } from 'vitest';
import { DemoStore } from './demo.store';
import { parseLiveComment } from './live-parser';
import { calculateTotal } from './totals';

describe('Live order parsing', () => {
  let store: DemoStore;
  beforeEach(() => {
    localStorage.clear();
    store = new DemoStore();
  });

  it('parses code, size and quantity with extra spaces', () => {
    const result = parseLiveComment('  A01   M   2 ', store.products());
    expect(result.ok).toBe(true);
    expect(result.product?.liveCode).toBe('A01');
    expect(result.quantity).toBe(2);
  });

  it('parses color names and Khmer digits', () => {
    const result = parseLiveComment('A01 black L ២', store.products());
    expect(result.ok).toBe(true);
    expect(result.color).toBe('black');
    expect(result.quantity).toBe(2);
  });

  it('sends unclear comments to manual review', () => {
    expect(parseLiveComment('hello everyone', store.products()).ok).toBe(false);
  });
});

describe('Stock reservation', () => {
  beforeEach(() => localStorage.clear());

  it('reserves stock once and prevents duplicate comments', () => {
    const store = new DemoStore();
    const parsed = parseLiveComment('A01 M 2', store.products());
    const product = parsed.product!;
    expect(store.reserve(product.id, parsed.size, parsed.color, 2, 'A01 M 2')).toContain('បានកក់');
    expect(store.products().find((p) => p.id === product.id)?.reserved).toBe(2);
    expect(store.reserve(product.id, parsed.size, parsed.color, 2, 'A01 M 2')).toContain('រួចហើយ');
  });

  it('rejects a reservation larger than variant stock', () => {
    const store = new DemoStore();
    const product = store.products()[0];
    const variant = product.variants[0];
    expect(
      store.reserve(product.id, variant.size, variant.color.toLowerCase(), 999, 'large request'),
    ).toContain('មិនគ្រប់គ្រាន់');
  });
});

describe('Order totals', () => {
  it('calculates line quantities and discount without going below zero', () => {
    expect(
      calculateTotal(
        [
          { price: 12.5, quantity: 2 },
          { price: 8, quantity: 1 },
        ],
        5,
      ),
    ).toBe(28);
    expect(calculateTotal([{ price: 10, quantity: 1 }], 25)).toBe(0);
  });
});
