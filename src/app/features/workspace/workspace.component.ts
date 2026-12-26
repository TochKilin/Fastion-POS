import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DemoStore } from '../../demo.store';
import { parseLiveComment } from '../../live-parser';
import { calculateTotal } from '../../totals';
import { AuthService } from '../../core/auth/auth.service';
import { PreferencesService } from '../../core/preferences.service';
import { FacebookLiveService } from '../../core/facebook-live.service';

type Page =
  | 'dashboard'
  | 'pos'
  | 'live'
  | 'orders'
  | 'products'
  | 'inventory'
  | 'customers'
  | 'delivery'
  | 'reports'
  | 'settings';

@Component({
  selector: 'app-workspace',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './workspace.component.html',
  styleUrl: './workspace.component.scss',
})
export class WorkspaceComponent {
  readonly Math = Math;
  readonly Date = Date;
  readonly store = inject(DemoStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly preferences = inject(PreferencesService);
  readonly facebook = inject(FacebookLiveService);
  readonly page = signal<Page>('dashboard');
  readonly lang = this.preferences.language;
  readonly currency = this.preferences.currency;
  readonly query = signal('');
  readonly cart = signal<{ id: string; qty: number }[]>([]);
  readonly discount = signal(0);
  readonly tendered = signal(0);
  readonly liveInput = signal('');
  readonly facebookLiveId = signal('');
  readonly toast = signal('');
  readonly isLive = signal(true);
  readonly speed = signal(1);
  readonly role = this.auth.role;
  readonly profileImage = computed(() =>
    this.role() === 'Cashier' ? 'assets/profiles/profile-2.jpg' : 'assets/profiles/profile.jpg',
  );
  readonly commentProfileImages = [
    'assets/profiles/profile.jpg',
    'assets/profiles/profile-2.jpg',
    'assets/products/product-photo-2.jpg',
    'assets/products/product-photo-3.jpg',
    'assets/products/product-photo-5.jpg',
  ];
  readonly authenticated = signal(true);
  readonly filteredProducts = computed(() =>
    this.store
      .products()
      .filter((p) =>
        `${p.name} ${p.sku} ${p.barcode} ${p.liveCode}`
          .toLowerCase()
          .includes(this.query().toLowerCase()),
      ),
  );
  readonly cartRows = computed(() =>
    this.cart()
      .map((row) => ({ ...this.store.products().find((p) => p.id === row.id)!, qty: row.qty }))
      .filter((row) => !!row.id),
  );
  readonly subtotal = computed(() => this.cartRows().reduce((s, x) => s + x.price * x.qty, 0));
  readonly total = computed(() =>
    calculateTotal(
      this.cartRows().map((row) => ({ price: row.price, quantity: row.qty })),
      this.discount(),
    ),
  );
  readonly nav: { id: Page; label: string; en: string; icon: string }[] = [
    { id: 'dashboard', label: 'ផ្ទាំងគ្រប់គ្រង', en: 'Dashboard', icon: 'space_dashboard' },
    { id: 'pos', label: 'ម៉ាស៊ីនគិតលុយ', en: 'Point of sale', icon: 'point_of_sale' },
    { id: 'live', label: 'ការបញ្ជាទិញ Live', en: 'Live orders', icon: 'radio_button_checked' },
    { id: 'orders', label: 'ការបញ្ជាទិញ', en: 'Orders', icon: 'receipt_long' },
    { id: 'products', label: 'ផលិតផល', en: 'Products', icon: 'checkroom' },
    { id: 'inventory', label: 'សារពើភណ្ឌ', en: 'Inventory', icon: 'inventory_2' },
    { id: 'customers', label: 'អតិថិជន', en: 'Customers', icon: 'groups' },
    { id: 'delivery', label: 'ការដឹកជញ្ជូន', en: 'Delivery', icon: 'local_shipping' },
    { id: 'reports', label: 'របាយការណ៍', en: 'Reports', icon: 'bar_chart_4_bars' },
    { id: 'settings', label: 'ការកំណត់', en: 'Settings', icon: 'settings' },
  ];
  readonly visibleNav = computed(() => {
    const allowed: Record<string, Page[]> = {
      Admin: this.nav.map((x) => x.id),
      Cashier: ['dashboard', 'pos', 'orders', 'customers'],
      'Live Seller': ['dashboard', 'live', 'orders', 'products'],
      Packer: ['dashboard', 'orders', 'delivery'],
    };
    return this.nav.filter((n) => allowed[this.role()]?.includes(n.id));
  });
  constructor() {
    this.route.data.subscribe((data) =>
      this.page.set((data['page'] as Page | undefined) ?? 'dashboard'),
    );
  }
  get pageTitle(): string {
    const n = this.nav.find((x) => x.id === this.page());
    return this.lang() === 'km' ? (n?.label ?? '') : (n?.en ?? '');
  }
  tx(khmer: string, english: string): string {
    return this.lang() === 'km' ? khmer : english;
  }
  commentAvatar(index: number): string {
    return this.commentProfileImages[index % this.commentProfileImages.length];
  }
  money(v: number): string {
    return this.currency() === 'USD'
      ? `$${v.toFixed(2)}`
      : `${Math.round(v * this.store.rate()).toLocaleString()} ៛`;
  }
  goto(id: Page): void {
    void this.router.navigateByUrl(`/${id}`);
  }
  add(id: string): void {
    const p = this.store.products().find((x) => x.id === id);
    const current = this.cart().find((x) => x.id === id)?.qty ?? 0;
    if (!p || current >= p.stock - p.reserved) {
      this.flash('ស្តុកមិនគ្រប់គ្រាន់');
      return;
    }
    this.cart.update((rows) => {
      const old = rows.find((x) => x.id === id);
      return old
        ? rows.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x))
        : [...rows, { id, qty: 1 }];
    });
  }
  changeQty(id: string, delta: number): void {
    this.cart.update((rows) =>
      rows
        .map((x) => (x.id === id ? { ...x, qty: Math.max(0, x.qty + delta) } : x))
        .filter((x) => x.qty),
    );
  }
  checkout(method: string): void {
    if (!this.cart().length) return;
    this.store.checkout(this.cartRows(), method, this.total());
    this.cart.set([]);
    this.discount.set(0);
    this.flash('បានរក្សាទុកការលក់ដោយជោគជ័យ');
  }
  parse(input = this.liveInput(), sourceId?: string, customerName?: string): void {
    const parsed = parseLiveComment(input, this.store.products());
    if (parsed.ok && parsed.product) {
      const result = this.store.reserve(
        parsed.product.id,
        parsed.size,
        parsed.color,
        parsed.quantity,
        sourceId ? `facebook:${sourceId}` : input,
        customerName,
      );
      this.flash(result);
    } else {
      this.store.addReview(input, parsed.reason ?? 'មិនអាចសម្គាល់បាន');
      this.flash('បានបញ្ជូនទៅកាន់ការពិនិត្យដោយដៃ');
    }
    this.liveInput.set('');
  }
  connectFacebookLive(): void {
    void this.facebook.connect(this.facebookLiveId());
  }
  addProduct(): void {
    this.store.addProduct();
    this.flash('បានបន្ថែមផលិតផលថ្មី');
  }
  markPacked(id: string): void {
    this.store.setOrderStatus(id, 'Packed');
  }
  reset(): void {
    this.store.reset();
    this.flash('ទិន្នន័យសាកល្បងត្រូវបានកំណត់ឡើងវិញ');
  }
  flash(msg: string): void {
    const english: Record<string, string> = {
      បានរក្សាទុកការលក់ដោយជោគជ័យ: 'Sale saved successfully',
      ស្តុកមិនគ្រប់គ្រាន់: 'Insufficient stock',
      បានបញ្ជូនទៅកាន់ការពិនិត្យដោយដៃ: 'Sent to manual review',
      បានបន្ថែមផលិតផលថ្មី: 'New product added',
      ទិន្នន័យសាកល្បងត្រូវបានកំណត់ឡើងវិញ: 'Demo data has been reset',
      បានរក្សាទុកការកំណត់: 'Settings saved',
      'បានបញ្ចូលស្តុក 10 ឯកតា': 'Added 10 units to stock',
      'បានរៀបចំ packing slips': 'Packing slips prepared',
      បានបន្ថែមអតិថិជន: 'Customer added',
      បានបង្កើតអ្នកប្រើសាកល្បង: 'Demo user created',
    };
    this.toast.set(this.lang() === 'km' ? msg : (english[msg] ?? msg));
    setTimeout(() => this.toast.set(''), 2600);
  }
  print(): void {
    window.print();
  }
  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
  downloadCsv(): void {
    const rows = this.store
      .orders()
      .map((o) => [o.id, o.customer, o.date, o.total, o.status, o.channel, o.method]);
    const csv = [
      'Order,Customer,Date,Total,Status,Channel,Method',
      ...rows.map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(',')),
    ].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'sovann-sales-report.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
