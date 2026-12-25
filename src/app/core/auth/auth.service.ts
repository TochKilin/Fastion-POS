import { Injectable, computed, signal } from '@angular/core';

export type UserRole = 'Admin' | 'Cashier' | 'Live Seller' | 'Packer';
export interface DemoUser {
  name: string;
  email: string;
  role: UserRole;
}

const USERS: DemoUser[] = [
  { name: 'Sokha Chan', email: 'admin@demo.shop', role: 'Admin' },
  { name: 'Dara Kim', email: 'cashier@demo.shop', role: 'Cashier' },
  { name: 'Sreyneang Lim', email: 'live@demo.shop', role: 'Live Seller' },
  { name: 'Vicheka Sok', email: 'packer@demo.shop', role: 'Packer' },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUser = signal<DemoUser | null>(this.restore());
  readonly user = this.currentUser.asReadonly();
  readonly authenticated = computed(() => this.currentUser() !== null);
  readonly role = computed<UserRole>(() => this.currentUser()?.role ?? 'Admin');
  readonly demoUsers = USERS;

  login(name: string, password: string): boolean {
    const user = USERS.find((candidate) => candidate.name === name);
    if (!user || (password.length > 0 && password !== 'demo123')) return false;
    this.currentUser.set(user);
    sessionStorage.setItem('sovann-demo-user', JSON.stringify(user));
    return true;
  }

  logout(): void {
    this.currentUser.set(null);
    sessionStorage.removeItem('sovann-demo-user');
  }

  private restore(): DemoUser | null {
    try {
      const value = sessionStorage.getItem('sovann-demo-user');
      if (!value) return null;
      const saved = JSON.parse(value) as DemoUser;
      return USERS.find((user) => user.email === saved.email) ?? null;
    } catch {
      return null;
    }
  }
}
