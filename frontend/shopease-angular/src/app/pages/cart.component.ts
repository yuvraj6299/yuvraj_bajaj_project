import { Component, OnInit, signal, computed } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ShopService } from '../shop.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],

  template: `

    <div class="container mt-4">

      <!-- Cart Header -->
      <div class="d-flex justify-content-between align-items-center mb-4">

        <h2>Your Cart</h2>

        @if (cart()?.items?.length > 0) {

          <button
            class="btn btn-outline-danger"
            [disabled]="busy()"
            (click)="clearCart()">
            Clear Cart
          </button>

        }

      </div>

      <!-- Loading -->
      @if (loading()) {
        <p class="text-primary">Loading cart...</p>
      }

      <!-- Success Message -->
      @if (message()) {
        <p class="text-success">{{ message() }}</p>
      }

      <!-- Error Message -->
      @if (errorMessage()) {
        <p class="text-danger">{{ errorMessage() }}</p>
      }

      @if (!loading() && cart(); as c) {

        @if (c.items.length > 0) {

          <!-- Cart Items -->
          @for (i of c.items; track i.id) {

            <div class="card p-3 mb-3 shadow-sm">

              <div class="row align-items-center">

                <!-- Product Information -->
                <div class="col-md-5">

                  <h5>{{ i.productName }}</h5>

                  <p class="text-secondary mb-0">
                    Price: {{ i.unitPrice | currency:'INR' }}
                  </p>

                </div>

                <!-- Quantity Controls -->
                <div class="col-md-4">

                  <div class="d-flex align-items-center gap-3">

                    <button
                      class="btn btn-outline-primary btn-sm"
                      [disabled]="busy() || i.quantity <= 1"
                      (click)="changeQuantity(i, -1)">
                      −
                    </button>

                    <strong>{{ i.quantity }}</strong>

                    <button
                      class="btn btn-outline-primary btn-sm"
                      [disabled]="busy()"
                      (click)="changeQuantity(i, 1)">
                      +
                    </button>

                  </div>

                </div>

                <!-- Remove Button -->
                <div class="col-md-3 text-md-end mt-3 mt-md-0">

                  <button
                    class="btn btn-outline-danger btn-sm"
                    [disabled]="busy()"
                    (click)="remove(i.productId)">
                    Remove
                  </button>

                </div>

              </div>

              <!-- Subtotal -->
              <div class="text-end mt-2">

                <strong>
                  Subtotal:
                  {{ i.unitPrice * i.quantity | currency:'INR' }}
                </strong>

              </div>

            </div>

          }

          <!-- Cart Summary -->
          <div class="card p-4 mt-4">

            <div class="d-flex justify-content-between align-items-center">

              <h4>Total Amount:</h4>

              <h4 class="text-primary">
                {{ total() | currency:'INR' }}
              </h4>

            </div>

            <div class="text-end mt-3">

              <a
                routerLink="/checkout"
                class="btn btn-primary btn-lg">
                Proceed to Checkout
              </a>

            </div>

          </div>

        } @else {

          <!-- Empty Cart -->
          <div class="text-center card p-5">

            <h4>Your Cart is Empty!</h4>

            <p class="text-secondary">
              You haven't added any products yet.
            </p>

            <div>
              <a routerLink="/products"
                 class="btn btn-primary">
                Continue Shopping
              </a>
            </div>

          </div>

        }

      }

    </div>

  `
})
export class CartComponent implements OnInit {

  cart = signal<any>(null);

  loading = signal(true);

  busy = signal(false);

  message = signal('');

  errorMessage = signal('');

  // Automatically calculate cart total
  total = computed(() => {

    const items = this.cart()?.items || [];

    return items.reduce(
      (sum: number, item: any) =>
        sum + (item.unitPrice * item.quantity),
      0
    );

  });

  constructor(private shop: ShopService) {}

  ngOnInit(): void {
    this.load();
  }

  // Load cart from backend
  load(): void {

    this.loading.set(true);
    this.errorMessage.set('');

    this.shop.cart().subscribe({

      next: (response) => {

        this.cart.set(response);

        this.loading.set(false);

      },

      error: (error) => {

        console.error(error);

        this.loading.set(false);

        this.errorMessage.set(
          'Please log in to view your cart.'
        );

      }

    });

  }

  // Increase or decrease quantity
  changeQuantity(item: any, change: number): void {

    const newQuantity = item.quantity + change;

    if (newQuantity < 1) {
      return;
    }

    this.busy.set(true);
    this.message.set('');
    this.errorMessage.set('');

    // IMPORTANT: Send productId, not cart item id
    this.shop.updateCart(item.productId, newQuantity).subscribe({

      next: () => {

        this.busy.set(false);

        this.message.set(
          'Cart quantity updated successfully!'
        );

        this.load();

      },

      error: (error) => {

        console.error(error);

        this.busy.set(false);

        this.errorMessage.set(
          'Unable to update product quantity.'
        );

      }

    });

  }

  // Remove individual product
  remove(productId: number): void {

    this.busy.set(true);
    this.message.set('');
    this.errorMessage.set('');

    this.shop.removeCart(productId).subscribe({

      next: () => {

        this.busy.set(false);

        this.message.set(
          'Product removed from cart.'
        );

        this.load();

      },

      error: (error) => {

        console.error(error);

        this.busy.set(false);

        this.errorMessage.set(
          'Unable to remove item.'
        );

      }

    });

  }

  // Clear complete cart
  clearCart(): void {

    this.busy.set(true);
    this.message.set('');
    this.errorMessage.set('');

    this.shop.clearCart().subscribe({

      next: () => {

        this.busy.set(false);

        this.message.set(
          'Your cart has been cleared.'
        );

        this.load();

      },

      error: (error) => {

        console.error(error);

        this.busy.set(false);

        this.errorMessage.set(
          'Unable to clear cart.'
        );

      }

    });

  }

}
