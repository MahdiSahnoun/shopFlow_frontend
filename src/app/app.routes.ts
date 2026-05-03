import { Routes } from '@angular/router';
import { Login } from './components/auth/login/login';
import { Register } from './components/auth/register/register';
import { Template } from './components/layout/template/template';
import { Dashboard } from './components/dashboard/dashboard';
import { authGuard, roleGuard } from './services/guards';
import { Role } from './models/models';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  {
    path: 'portal',
    component: Template,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: Dashboard },
      { 
        path: 'profile', 
        loadComponent: () => import('./components/shared/profile/profile').then(m => m.Profile)
      },
      // Customer Routes
      { 
        path: 'products', 
        loadComponent: () => import('./components/customer/product-list/product-list').then(m => m.ProductList),
        canActivate: [roleGuard], data: { role: Role.CUSTOMER }
      },
      { 
        path: 'cart', 
        loadComponent: () => import('./components/customer/cart/cart').then(m => m.CartView),
        canActivate: [roleGuard], data: { role: Role.CUSTOMER }
      },
      { 
        path: 'orders', 
        loadComponent: () => import('./components/customer/orders/orders').then(m => m.Orders),
        canActivate: [roleGuard], data: { role: Role.CUSTOMER }
      },
      { 
        path: 'payment-success', 
        loadComponent: () => import('./components/customer/payment-success/payment-success').then(m => m.PaymentSuccess),
        canActivate: [roleGuard], data: { role: Role.CUSTOMER }
      },
      // Seller Routes
      { 
        path: 'seller/products', 
        loadComponent: () => import('./components/seller/products/products').then(m => m.SellerProducts),
        canActivate: [roleGuard], data: { role: Role.SELLER }
      },
      { 
        path: 'seller/orders', 
        loadComponent: () => import('./components/seller/orders/seller-orders').then(m => m.SellerOrders),
        canActivate: [roleGuard], data: { role: Role.SELLER }
      },
      // Admin Routes
      { 
        path: 'admin/categories', 
        loadComponent: () => import('./components/admin/categories/categories').then(m => m.Categories),
        canActivate: [roleGuard], data: { role: Role.ADMIN }
      },
      { 
        path: 'admin/coupons', 
        loadComponent: () => import('./components/admin/coupons/coupons').then(m => m.Coupons),
        canActivate: [roleGuard], data: { role: Role.ADMIN }
      },
      { 
        path: 'admin/orders', 
        loadComponent: () => import('./components/admin/orders/admin-orders').then(m => m.AdminOrders),
        canActivate: [roleGuard], data: { role: Role.ADMIN }
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
