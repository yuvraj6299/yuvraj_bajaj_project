import { Component, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';
import { ShopService } from '../shop.service';

@Component({
  standalone: true,
  imports: [CurrencyPipe],

  template: `
    <h2>Checkout</h2>

    <div class="card p-4" style="max-width:600px">

      @if (loading()) {
        <p>Loading order total...</p>
      } @else {

        <p>
          Order total:
          <strong>{{ total() | currency:'INR' }}</strong>
        </p>

        <p class="text-secondary">
          This demo uses a simulated payment response only.
        </p>

        <button
          class="btn btn-primary"
          (click)="pay(true)"
          [disabled]="busy() || total() <= 0">

          Simulate successful payment

        </button>

        <button
          class="btn btn-outline-danger mt-2"
          (click)="pay(false)"
          [disabled]="busy() || total() <= 0">

          Simulate failed payment

        </button>
      }

      <p class="mt-3">{{ message() }}</p>

    </div>
  `
})

export class CheckoutComponent implements OnInit {

  total = signal(0);
  loading = signal(true);
  busy = signal(false);
  message = signal('');

  constructor(
    private shop: ShopService,
    private router: Router
  ) {}

  // Load cart total
  ngOnInit() {

    this.shop.cart().subscribe({

      next: (r) => {

        const items = r.items || [];

        const calculatedTotal = items.reduce(
          (sum: number, item: any) =>
            sum + Number(item.unitPrice) * Number(item.quantity),
          0
        );

        this.total.set(Number(r.total ?? calculatedTotal));

        this.loading.set(false);

        if (this.total() <= 0) {
          this.message.set(
            'Your cart is empty. Please add products first.'
          );
        }
      },

      error: () => {

        this.message.set('Unable to load cart. Please log in again.');
        this.loading.set(false);

      }
    });
  }

  // Payment process
  pay(success: boolean) {

    if (this.total() <= 0) {

      this.message.set('Cannot proceed with an empty cart.');
      return;

    }

    this.busy.set(true);
    this.message.set('Creating order...');

    // Step 1: Create order
    this.shop.checkout(this.total()).subscribe({

      next: (o) => {

        // Step 2: Simulate payment
        this.message.set('Processing payment...');

        this.shop.pay(o.id, this.total(), success).subscribe({

          next: () => {

            const status = success
              ? 'CONFIRMED'
              : 'PAYMENT_FAILED';

            // Step 3: Update order status
            this.shop.updateOrder(o.id, status).subscribe({

              next: () => {

                // Step 4: Clear cart only after successful payment
                if (success) {

                  this.message.set(
                    'Payment successful. Clearing cart...'
                  );

                  this.shop.clearCart().subscribe({

                    next: () => {

                      this.message.set(
                        'Payment successful. Order confirmed and cart cleared.'
                      );

                      this.busy.set(false);
                      this.router.navigateByUrl('/orders');

                    },

                    error: () => {

                      this.message.set(
                        'Order confirmed, but unable to clear cart.'
                      );

                      this.busy.set(false);
                      this.router.navigateByUrl('/orders');

                    }
                  });

                } else {

                  // Failed payment: keep cart items
                  this.message.set(
                    'Payment failed. Order marked as failed. Cart items are retained.'
                  );

                  this.busy.set(false);
                  this.router.navigateByUrl('/orders');

                }
              },

              error: () => {

                this.message.set('Unable to update order status.');
                this.busy.set(false);

              }
            });
          },

          error: () => {

            this.message.set('Payment request failed.');
            this.busy.set(false);

          }
        });
      },

      error: () => {

        this.message.set('Could not create order.');
        this.busy.set(false);

      }
    });
  }
}
