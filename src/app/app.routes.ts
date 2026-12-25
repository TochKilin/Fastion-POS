import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth/auth.guard';
import { UserRole } from './core/auth/auth.service';

const allRoles: UserRole[] = ['Admin', 'Cashier', 'Live Seller', 'Packer'];
const workspace = (page: string, roles: UserRole[] = allRoles) => ({
  path: page,
  loadComponent: () =>
    import('./features/workspace/workspace.component').then((module) => module.WorkspaceComponent),
  canActivate: [authGuard, roleGuard],
  data: { page, roles },
});

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login.component').then((module) => module.LoginComponent),
  },
  workspace('dashboard'),
  workspace('pos', ['Admin', 'Cashier']),
  workspace('live', ['Admin', 'Live Seller']),
  workspace('orders'),
  workspace('products', ['Admin', 'Live Seller']),
  workspace('inventory', ['Admin']),
  workspace('customers', ['Admin', 'Cashier']),
  workspace('delivery', ['Admin', 'Packer']),
  workspace('reports', ['Admin']),
  workspace('settings', ['Admin']),
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: '**', redirectTo: 'dashboard' },
];
