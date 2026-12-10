import {
  Component,
  OnInit,
  OnDestroy,
  signal,
  computed
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ShopService } from '../shop.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, RouterLink],

  template: `

    <!-- Toast Notification -->
    @if (message()) {
      <div
        class="shop-toast"
        [class.toast-error]="toastType() === 'error'"
        role="status">

        <span class="toast-icon">
          {{ toastType() === 'success' ? '✓' : '!' }}
        </span>

        <div class="toast-content">
          <strong>
            {{ toastType() === 'success' ? 'Success!' : 'Attention!' }}
          </strong>

          <p>{{ message() }}</p>
        </div>

        <button
          class="toast-close"
          type="button"
          aria-label="Close notification"
          (click)="clearToast()">
          ×
        </button>

      </div>
    }

    <div class="container mt-4">

      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4">

        <div>
          <h2>{{ category() === 'All' ? 'Shop Products' : category() }}</h2>
          <p class="text-secondary">Discover something useful today.</p>
        </div>

        <input
          type="text"
          class="form-control"
          style="max-width:280px"
          placeholder="Search products..."
          [(ngModel)]="search"
          (ngModelChange)="load()">

      </div>

      @if (loading()) {
        <p class="text-primary">Loading products...</p>
      }

      @if (errorMessage()) {
        <p class="text-danger">{{ errorMessage() }}</p>
      }

      <div class="row g-4">

        @for (p of filteredProducts(); track p.id) {

          <div class="col-sm-6 col-lg-4">

            <div class="card h-100 shadow-sm">

              <img
                [src]="p.imageUrl || fallbackImage"
                [alt]="p.name"
                class="card-img-top"
                loading="lazy"
                style="height:220px; width:100%; object-fit:contain; padding:10px;"
                (error)="onImageError($event)">

              <div class="card-body">

                <span class="badge text-bg-light">
                  {{ p.category }}
                </span>

                <h5 class="mt-2">{{ p.name }}</h5>

                <p class="text-secondary">
                  {{ p.description }}
                </p>

                <h5 class="text-primary">
                  {{ p.price | currency:'INR' }}
                </h5>

                <div class="d-flex justify-content-between align-items-center">
                  <small>{{ p.stock }} in stock</small>
                </div>

                <div class="d-flex gap-2 mt-3">

                  <a
                    [routerLink]="['/products', p.id]"
                    class="btn btn-outline-primary">
                    View Details
                  </a>

                  <button
                    class="btn btn-primary"
                    [disabled]="p.stock < 1"
                    (click)="add(p)">
                    Add to Cart
                  </button>

                </div>

              </div>
            </div>
          </div>

        } @empty {

          @if (!loading() && !errorMessage()) {
            <p class="text-secondary">No products found.</p>
          }

        }

      </div>

    </div>

  `,

  styles: [`

    .shop-toast {
      position: fixed;
      top: 85px;
      right: 25px;
      z-index: 9999;

      display: flex;
      align-items: center;
      gap: 13px;

      width: min(360px, calc(100vw - 30px));
      padding: 16px;

      background: #171421;
      border: 1px solid #8b5cf6;
      border-radius: 12px;

      color: #ffffff;

      box-shadow: 0 8px 30px rgba(139, 92, 246, 0.25);

      animation: toastSlideIn 0.3s ease;
    }

    .toast-icon {
      display: flex;
      align-items: center;
      justify-content: center;

      min-width: 34px;
      height: 34px;

      border-radius: 50%;
      background: #8b5cf6;
      color: white;

      font-size: 20px;
      font-weight: bold;
    }

    .toast-content {
      flex: 1;
    }

    .toast-content strong {
      color: #c4b5fd;
      font-size: 15px;
    }

    .toast-content p {
      margin: 4px 0 0;
      color: #d1d5db;
      font-size: 13px;
    }

    .toast-close {
      border: none;
      background: transparent;
      color: #aaa;
      font-size: 23px;
      cursor: pointer;
    }

    .toast-error {
      border-color: #ef4444;
    }

    .toast-error .toast-icon {
      background: #dc2626;
    }

    .toast-error .toast-content strong {
      color: #fca5a5;
    }

    @keyframes toastSlideIn {
      from {
        opacity: 0;
        transform: translateX(30px);
      }

      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    @media (max-width: 576px) {
      .shop-toast {
        top: 75px;
        right: 15px;
      }
    }

  `]
})

export class ProductsComponent implements OnInit, OnDestroy {

  products = signal<any[]>([]);

  category = signal('All');

  loading = signal(false);

  errorMessage = signal('');

  message = signal('');

  toastType = signal<'success' | 'error'>('success');

  search = '';

  fallbackImage =
    'https://placehold.co/600x400?text=ShopEase';

  private toastTimer: ReturnType<typeof setTimeout> | undefined;

  filteredProducts = computed(() => {

    const selectedCategory = this.category().toLowerCase();

    const allProducts = this.products();

    if (selectedCategory === 'all') {
      return allProducts;
    }

    return allProducts.filter(p =>
      String(p.category || '').trim().toLowerCase()
        === selectedCategory
    );

  });

  constructor(
    private shop: ShopService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {

    this.route.queryParamMap.subscribe(params => {

      const selectedCategory = params.get('category') || 'All';

      this.category.set(selectedCategory);

      this.load();

    });

  }

  load(): void {

    this.loading.set(true);
    this.errorMessage.set('');

    this.shop.products(this.search).subscribe({

      next: (response) => {

        this.products.set(response || []);

        this.loading.set(false);

        console.log('Products received:', response);

      },

      error: (error) => {

        console.error(error);

        this.loading.set(false);

        this.errorMessage.set(
          'Could not load products. Check backend services.'
        );

      }

    });

  }

  // Add product to cart
  add(p: any): void {

    this.shop.addCart(p).subscribe({

      next: () => {

        this.showToast(
          p.name + ' added to cart successfully!',
          'success'
        );

      },

      error: (error) => {

        console.error(error);

        this.showToast(
          'Please log in before adding items.',
          'error'
        );

      }

    });

  }

  // Display toast for 3 seconds
  showToast(
    text: string,
    type: 'success' | 'error'
  ): void {

    this.clearToast();

    this.message.set(text);
    this.toastType.set(type);

    this.toastTimer = setTimeout(() => {
      this.clearToast();
    }, 3000);

  }

  // Close toast manually
  clearToast(): void {

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
      this.toastTimer = undefined;
    }

    this.message.set('');

  }

  onImageError(event: Event): void {

    const img = event.target as HTMLImageElement;

    img.onerror = null;

    img.src = this.fallbackImage;

  }

  ngOnDestroy(): void {
    this.clearToast();
  }

}
