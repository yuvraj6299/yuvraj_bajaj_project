
import { Routes } from '@angular/router';

import { HomeComponent } from './pages/home.component';
import { ProductsComponent } from './pages/products.component';
import { ProductDetailsComponent } from './pages/product-details.component';

import { LoginComponent } from './pages/login.component';
import { RegisterComponent } from './pages/register.component';
import { CartComponent } from './pages/cart.component';
import { OrdersComponent } from './pages/orders.component';
import { CheckoutComponent } from './pages/checkout.component';
import { AdminComponent } from './pages/admin.component';

import { authGuard, guestGuard, roleGuard } from './auth.guard';

export const routes: Routes = [

  // Public Home Page
  {
    path: '',
    component: HomeComponent
  },

  // Login
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [guestGuard]
  },

  // Register
  {
    path: 'register',
    component: RegisterComponent,
    canActivate: [guestGuard]
  },

  // Customer Products
  {
    path: 'products',
    component: ProductsComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'CUSTOMER' }
  },

  // Product Details
  {
    path: 'products/:id',
    component: ProductDetailsComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'CUSTOMER' }
  },

  // Customer Cart
  {
    path: 'cart',
    component: CartComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'CUSTOMER' }
  },

  // Customer Checkout
  {
    path: 'checkout',
    component: CheckoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'CUSTOMER' }
  },

  // Customer Orders
  {
    path: 'orders',
    component: OrdersComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'CUSTOMER' }
  },

  // Admin Dashboard
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [authGuard, roleGuard],
    data: { role: 'ADMIN' }
  },

  // Invalid URL
  {
    path: '**',
    redirectTo: ''
  }

];
