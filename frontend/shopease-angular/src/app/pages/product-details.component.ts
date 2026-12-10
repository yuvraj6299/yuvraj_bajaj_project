import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { ShopService } from '../shop.service';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],

  template: `
    <div class="container mt-4">

      <a routerLink="/products"
         class="btn btn-outline-secondary mb-4">
        Back to Products
      </a>

      @if (loading()) {
        <p class="text-primary">Loading product details...</p>
      }

      @if (errorMessage()) {
        <p class="text-danger">{{ errorMessage() }}</p>
      }

      @if (product(); as p) {

        <div class="card shadow-sm p-4">
          <div class="row g-4 align-items-center">

            <div class="col-md-5">
              <img
                [src]="p.imageUrl || fallbackImage"
                [alt]="p.name"
                class="img-fluid rounded"
                style="width:100%; max-height:350px; object-fit:contain;"
                (error)="onImageError($event)">
            </div>

            <div class="col-md-7">

              <span class="badge text-bg-light">
                {{ p.category }}
              </span>

              <h2 class="mt-3">{{ p.name }}</h2>

              <p class="text-secondary">
                {{ p.description }}
              </p>

              <h3 class="text-primary">
                {{ p.price | currency:'INR' }}
              </h3>

              <p>
                **Available Stock:** {{ p.stock }}
              </p>

              <button
                class="btn btn-primary btn-lg"
                [disabled]="p.stock < 1"
                (click)="addToCart(p)">
                Add to Cart
              </button>

              <p class="text-success mt-3">
                {{ message() }}
              </p>

            </div>
          </div>
        </div>

      }

    </div>
  `
})
export class ProductDetailsComponent implements OnInit {

  product = signal<any>(null);

  loading = signal(true);

  errorMessage = signal('');

  message = signal('');

  fallbackImage =
    'https://placehold.co/600x400?text=ShopEase';

  constructor(
    private route: ActivatedRoute,
    private shop: ShopService
  ) {}

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.loading.set(false);
      this.errorMessage.set('Product ID is missing.');
      return;
    }

    // Fetch products and find the selected product
    this.shop.products('').subscribe({

      next: (response) => {

        const selectedProduct = (response || []).find(
          (p: any) => String(p.id) === id
        );

        if (selectedProduct) {
          this.product.set(selectedProduct);
        } else {
          this.errorMessage.set('Product not found.');
        }

        this.loading.set(false);

      },

      error: (error) => {

        console.error(error);

        this.loading.set(false);

        this.errorMessage.set(
          'Could not load product details.'
        );

      }

    });

  }

  addToCart(p: any): void {

    this.shop.addCart(p).subscribe({

      next: () => {
        this.message.set(
          p.name + ' added to cart successfully!'
        );
      },

      error: (error) => {
        console.error(error);
        this.message.set(
          'Please log in before adding items.'
        );
      }

    });

  }

  onImageError(event: Event): void {

    const img = event.target as HTMLImageElement;

    img.onerror = null;

    img.src = this.fallbackImage;

  }

}
