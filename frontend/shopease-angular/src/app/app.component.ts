import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <nav class="shop-navbar">
      <div class="container d-flex align-items-center justify-content-between flex-wrap gap-3">
        <a class="navbar-brand d-flex align-items-center" routerLink="/">
          <span class="brand-mark">S</span>ShopEase<span style="color:#a88cff">.</span>
        </a>
        <div class="nav-links">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Home</a>
          @if (auth.token()) {
            @if (auth.user()?.role === 'ADMIN') {
              <a routerLink="/admin" routerLinkActive="active">Dashboard</a>
              <a routerLink="/products" routerLinkActive="active">Catalogue</a>
            } @else {
              <a routerLink="/products" routerLinkActive="active">Shop</a>
              <a routerLink="/cart" routerLinkActive="active">Cart</a>
              <a routerLink="/orders" routerLinkActive="active">Orders</a>
            }
            <span class="nav-user">{{ auth.user()?.name }}</span>
            <button class="btn btn-sm btn-outline-light" (click)="logout()">Logout</button>
          } @else {
            <a routerLink="/login" routerLinkActive="active">Login</a>
            <a routerLink="/register" class="btn btn-primary btn-sm">Create account</a>
          }
        </div>
      </div>
    </nav>
    <main class="container page"><router-outlet /></main>
    <footer class="text-center py-4">© 2026 ShopEase · Thoughtful shopping, beautifully simple.</footer>
  `
})
export class AppComponent {
  constructor(public auth: AuthService, private router: Router) {}
  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }
}
