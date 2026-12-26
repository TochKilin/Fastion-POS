import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Customer, LiveSession, Movement, Order, Product, ReviewItem } from './models';

const productPhotoByIndex = [
  2, 5, 2, 4, 1, 3, 2, 5, 4, 1, 2, 5, 4, 3, 2, 4, 1, 5, 2, 3, 1, 1, 3, 4, 1, 4, 2, 1, 4, 3,
];
const names = [
  'Linen Weekend Shirt',
  'Classic Cotton Tee',
  'Pleated Midi Skirt',
  'Relaxed Denim Jeans',
  'Soft Knit Cardigan',
  'Everyday Blazer',
  'Summer Wrap Dress',
  'Ribbed Tank Top',
  'Wide Leg Trousers',
  'Cropped Hoodie',
  'Floral Maxi Dress',
  'Oxford Button Shirt',
  'High Waist Shorts',
  'Lightweight Jacket',
  'Satin Slip Dress',
  'Cargo Pants',
  'Puff Sleeve Blouse',
  'Basic Polo Shirt',
  'A-Line Mini Skirt',
  'Utility Vest',
  'Cotton Lounge Set',
  'Striped Knit Top',
  'Tailored Vest',
  'Denim Jacket',
  'Chiffon Blouse',
  'Straight Leg Jeans',
  'Ruffle Hem Dress',
  'Canvas Overshirt',
  'Linen Blend Pants',
  'Classic Trench Coat',
];
const colors = ['Black', 'White', 'Beige', 'Blue'];
const sizes = ['S', 'M', 'L', 'XL'];

@Injectable({ providedIn: 'root' })
export class DemoStore {
  readonly rate = signal(4100);
  readonly products = signal<Product[]>(this.seedProducts());
  readonly customers = signal<Customer[]>(
    Array.from({ length: 20 }, (_, i) => ({
      id: `CUS-${1001 + i}`,
      name:
        ['Sokha Chan', 'Dara Kim', 'Sreyneang Lim', 'Vicheka Sok', 'Malis Heng'][i % 5] +
        (i > 4 ? ` ${i + 1}` : ''),
      phone: `0${12 + (i % 8)}${345678 + i}`,
      address: `${i + 2} Street ${(i % 3) + 1}, Phnom Penh`,
      orders: 2 + (i % 12),
      blacklisted: false,
    })),
  );
  readonly orders = signal<Order[]>(
    Array.from({ length: 50 }, (_, i) => ({
      id: `ORD-${String(2500 + i).slice(-4)}`,
      customer: ['Sokha Chan', 'Dara Kim', 'Sreyneang Lim', 'Vicheka Sok'][i % 4],
      date: `2026-12-${String((i % 24) + 1).padStart(2, '0')}`,
      total: 14 + ((i * 7) % 90),
      status: ['Pending', 'Paid', 'Packed', 'Shipped', 'Delivered'][i % 5] as Order['status'],
      channel: i % 2 ? 'POS' : 'Facebook Live',
      method: i % 3 ? 'Cash' : 'KHQR',
      tracking: i % 3 ? `KH${650010 + i}` : undefined,
    })),
  );
  readonly sessions = signal<LiveSession[]>([
    {
      id: 'LIVE-01',
      title: 'Friday new arrivals',
      viewers: 326,
      orders: 27,
      sales: 684.5,
      status: 'Live',
    },
    {
      id: 'LIVE-02',
      title: 'Weekend basics',
      viewers: 218,
      orders: 19,
      sales: 412,
      status: 'Ended',
    },
    {
      id: 'LIVE-03',
      title: 'Holiday collection',
      viewers: 491,
      orders: 38,
      sales: 1092,
      status: 'Ended',
    },
  ]);
  readonly movements = signal<Movement[]>(
    Array.from({ length: 12 }, (_, i) => ({
      id: `MOV-${120 + i}`,
      date: `2026-12-${String(24 - (i % 20)).padStart(2, '0')}`,
      product: names[i],
      type: i % 3 ? 'Sale' : 'Stock in',
      qty: i % 3 ? -1 : 12,
      note: i % 3 ? 'POS sale' : 'Supplier delivery',
    })),
  );
  readonly reviews = signal<ReviewItem[]>([
    { id: 'REV-01', comment: 'A0? beige m ២', reason: 'លេខម៉ូដមិនច្បាស់' },
  ]);
  readonly sessionComments = signal([
    'A01 M 2',
    'A02 black L',
    'A03 ពណ៌ស S ១',
    'ខោខ្មៅ size M',
    'A04 L 2',
  ]);
  readonly processedComments = signal<string[]>([]);
  constructor() {
    this.load();
  }
  private load(): void {
    try {
      const raw = localStorage.getItem('khmer-pos-demo');
      if (raw) {
        const d = JSON.parse(raw);
        const products: Product[] = (d.products ?? this.seedProducts()).map((product: Product) => {
          const idx = Number(product.id.match(/\d+$/)?.[0] ?? '1') - 1;
          return { ...product, image: this.productPhoto(idx) };
        });
        this.products.set(products);
        this.orders.set(d.orders);
        this.customers.set(d.customers);
        this.movements.set(d.movements);
        this.reviews.set(d.reviews ?? []);
        this.processedComments.set(d.processedComments ?? []);
        this.rate.set(d.rate ?? 4100);
      }
    } catch {
      /* Invalid demo cache falls back to seed data. */
    }
  }
  private persist(): void {
    localStorage.setItem(
      'khmer-pos-demo',
      JSON.stringify({
        products: this.products(),
        orders: this.orders(),
        customers: this.customers(),
        movements: this.movements(),
        reviews: this.reviews(),
        processedComments: this.processedComments(),
        rate: this.rate(),
      }),
    );
  }
  private productPhoto(index: number): string {
    const photo =
      productPhotoByIndex[
        ((index % productPhotoByIndex.length) + productPhotoByIndex.length) %
          productPhotoByIndex.length
      ];
    return `assets/products/product-photo-${photo}.jpg`;
  }
  private seedProducts(): Product[] {
    return names.map((name, i) => {
      const variants = sizes.flatMap((size, j) =>
        colors.slice(0, 2).map((color, k) => ({
          size,
          color,
          sku: `SKU-${String(i + 1).padStart(3, '0')}-${size}-${k ? 'W' : 'B'}`,
          barcode: `885${String(i + 1).padStart(3, '0')}${j}${k}001`,
          stock: 6 + ((i + j + k) % 15),
        })),
      );
      return {
        id: `P-${i + 1}`,
        name,
        category: ['Tops', 'Bottoms', 'Dresses', 'Outerwear'][i % 4],
        sku: `SKU-${String(i + 1).padStart(3, '0')}`,
        barcode: `885000${String(i + 1).padStart(4, '0')}`,
        liveCode: `A${String(i + 1).padStart(2, '0')}`,
        cost: 5 + (i % 7),
        price: 12 + ((i * 3) % 28),
        stock: variants.reduce((s, v) => s + v.stock, 0),
        reserved: 0,
        image: this.productPhoto(i),
        variants,
      };
    });
  }
  listProducts(): Observable<Product[]> {
    return of(this.products()).pipe(delay(220));
  }
  listOrders(): Observable<Order[]> {
    return of(this.orders()).pipe(delay(220));
  }
  reserve(
    id: string,
    size: string | undefined,
    color: string | undefined,
    qty: number,
    comment: string,
    customer = 'Facebook customer',
  ): string {
    if (this.processedComments().includes(comment)) return 'មតិយោបល់នេះត្រូវបានទទួលរួចហើយ';
    const p = this.products().find((x) => x.id === id);
    if (!p) return 'មិនឃើញផលិតផល';
    const variant = p.variants.find(
      (v) => v.size === size && (!color || v.color.toLowerCase() === color),
    );
    if (!variant || variant.stock < qty) return 'ស្តុកមិនគ្រប់គ្រាន់';
    this.products.update((all) =>
      all.map((x) =>
        x.id === id
          ? {
              ...x,
              reserved: x.reserved + qty,
              variants: x.variants.map((v) => (v === variant ? { ...v, stock: v.stock - qty } : v)),
            }
          : x,
      ),
    );
    this.processedComments.update((c) => [...c, comment]);
    this.orders.update((o) => [
      {
        id: `ORD-${Date.now().toString().slice(-6)}`,
        customer,
        date: new Date().toISOString().slice(0, 10),
        total: p.price * qty,
        status: 'Pending',
        channel: 'Facebook Live',
        method: 'COD',
      },
      ...o,
    ]);
    this.persist();
    return `បានកក់ ${qty} × ${p.name}`;
  }
  addReview(comment: string, reason: string): void {
    this.reviews.update((x) => [{ id: `REV-${Date.now()}`, comment, reason }, ...x]);
    this.persist();
  }
  checkout(
    rows: { id: string; name: string; price: number; qty: number }[],
    method: string,
    total: number,
  ): void {
    for (const row of rows)
      this.products.update((all) =>
        all.map((p) => (p.id === row.id ? { ...p, stock: Math.max(0, p.stock - row.qty) } : p)),
      );
    this.orders.update((o) => [
      {
        id: `ORD-${Date.now().toString().slice(-6)}`,
        customer: 'Walk-in customer',
        date: new Date().toISOString().slice(0, 10),
        total,
        status: 'Paid',
        channel: 'POS',
        method,
      },
      ...o,
    ]);
    this.persist();
  }
  addProduct(): void {
    const p = this.seedProducts()[0];
    const n = this.products().length + 1;
    this.products.update((all) => [
      {
        ...p,
        id: `P-${n}`,
        name: `New sample style ${n}`,
        sku: `SKU-${String(n).padStart(3, '0')}`,
        liveCode: `A${String(n).padStart(2, '0')}`,
        image: this.productPhoto(n - 1),
        stock: 0,
        variants: p.variants.map((v) => ({ ...v, stock: 0 })),
      },
      ...all,
    ]);
    this.persist();
  }
  setOrderStatus(id: string, status: Order['status']): void {
    this.orders.update((all) => all.map((o) => (o.id === id ? { ...o, status } : o)));
    this.persist();
  }
  setLiveSessionStatus(status: string): void {
    this.sessions.update((sessions) =>
      sessions.map((session, index) => (index === 0 ? { ...session, status } : session)),
    );
    this.persist();
  }
  addCustomer(): void {
    this.customers.update((customers) => [
      {
        id: `CUS-${Date.now()}`,
        name: 'អតិថិជនថ្មី',
        phone: '012 000 000',
        address: 'Phnom Penh',
        orders: 0,
        blacklisted: false,
      },
      ...customers,
    ]);
    this.persist();
  }
  toggleCustomerBlacklist(id: string): void {
    this.customers.update((customers) =>
      customers.map((customer) =>
        customer.id === id ? { ...customer, blacklisted: !customer.blacklisted } : customer,
      ),
    );
    this.persist();
  }
  removeReview(id: string): void {
    this.reviews.update((reviews) => reviews.filter((review) => review.id !== id));
    this.persist();
  }
  packPaidOrders(): void {
    this.orders.update((orders) =>
      orders.map((order) => (order.status === 'Paid' ? { ...order, status: 'Packed' } : order)),
    );
    this.persist();
  }
  adjustStock(id: string, qty: number): void {
    this.products.update((all) =>
      all.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + qty) } : p)),
    );
    this.movements.update((m) => [
      {
        id: `MOV-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        product: this.products().find((p) => p.id === id)?.name ?? '',
        type: qty > 0 ? 'Stock in' : 'Adjustment',
        qty,
        note: 'Manual adjustment',
      },
      ...m,
    ]);
    this.persist();
  }
  updateRate(rate: number): void {
    this.rate.set(rate);
    this.persist();
  }
  reset(): void {
    localStorage.removeItem('khmer-pos-demo');
    this.products.set(this.seedProducts());
    this.orders.set(
      Array.from({ length: 50 }, (_, i) => ({
        id: `ORD-${2500 + i}`,
        customer: this.customers()[i % 20].name,
        date: '2026-12-24',
        total: 22 + (i % 50),
        status: 'Paid',
        channel: 'POS',
        method: 'Cash',
      })),
    );
    this.reviews.set([]);
    this.rate.set(4100);
  }
}
