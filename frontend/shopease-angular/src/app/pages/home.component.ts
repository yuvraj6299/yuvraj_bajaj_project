import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero mb-5">
      <span class="badge rounded-pill mb-4" style="background:#30264e;color:#d8ccff;padding:9px 14px">THE SHOP EASE EDIT</span>
      <h1>Good finds.<br><span style="color:#ae98ff">Better living.</span></h1>
      <p class="lead mt-3">Discover everyday essentials, thoughtful tech and fresh styles — all in one place.</p>
      <div class="d-flex flex-wrap gap-3 mt-4">
        <a routerLink="/products" [queryParams]="{category:'All'}" class="btn btn-primary btn-lg">Explore collection <span aria-hidden="true">↗</span></a>
        @if (!auth.token()) {
          <a routerLink="/register" class="btn btn-outline-light btn-lg">Join ShopEase</a>
        }
      </div>
      <div class="d-flex flex-wrap gap-4 mt-5">
        <div><strong style="color:#fff">Curated</strong><br><small>Everyday essentials</small></div>
        <div><strong style="color:#fff">Simple</strong><br><small>Easy checkout</small></div>
        <div><strong style="color:#fff">Convenient</strong><br><small>Order overview</small></div>
      </div>
    </section>

    <section class="mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
        <div><p class="text-uppercase mb-2" style="color:#a88cff;letter-spacing:.16em;font-size:.75rem">Find your next favourite</p><h2 class="mb-0">Explore categories</h2></div>
        <a routerLink="/products" [queryParams]="{category:'All'}">View all products ↗</a>
      </div>
      <div class="row g-3">
        @for (category of categories; track category.name) {
          <div class="col-6 col-lg-3">
            <a class="category-card d-flex flex-column text-decoration-none h-100" [routerLink]="['/products']" [queryParams]="{category:category.name}">
              <span class="fs-2 mb-3">{{ category.icon }}</span>
              <h5 class="mb-1">{{ category.name }}</h5>
              <small>Explore collection ↗</small>
            </a>
          </div>
        }
      </div>
    </section>

    <section class="card p-4 p-md-5 text-center mb-4" style="background:radial-gradient(circle at 50% 0%,#6245a52b,transparent 60%),#12141c !important">
      <p class="text-uppercase mb-2" style="color:#a88cff;letter-spacing:.16em;font-size:.75rem">Your next favourite is waiting</p>
      <h2>Make room for something good.</h2>
      <p class="mb-4">Browse the catalogue and find something that fits your everyday.</p>
      <div><a routerLink="/products" [queryParams]="{category:'All'}" class="btn btn-primary">Browse products</a></div>
    </section>
  `
})
export class HomeComponent {
  categories = [
    { name: 'Electronics', icon: '⌘' },
    { name: 'Fashion', icon: '✳' },
    { name: 'Accessories', icon: '◇' },
    { name: 'All', icon: '✦' }
  ];
  constructor(public auth: AuthService) {}
}
