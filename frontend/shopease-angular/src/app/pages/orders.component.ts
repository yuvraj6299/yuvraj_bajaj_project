import { Component, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ShopService } from '../shop.service';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe],

  template: `
    <h2>My orders</h2>

    @if (loading()) {
      <p>Loading orders...</p>
    }
    @else if (orders().length > 0) {

      @for (o of orders(); track o.id) {

        <div class="card p-3 mb-3">

          <div class="d-flex justify-content-between">
            <strong>Order #{{ o.id }}</strong>

            <span class="badge text-bg-primary">
              {{ o.status }}
            </span>
          </div>

          <p class="mb-0">
            {{ o.total | currency:'INR' }}
            ·
            {{ o.createdAt | date:'medium' }}
          </p>

        </div>
      }

    }
    @else {
      <p>{{ message() }}</p>
    }
  `
})

export class OrdersComponent implements OnInit {

  orders = signal<any[]>([]);
  loading = signal(true);
  message = signal('Loading orders...');

  constructor(private shop: ShopService) {}

  ngOnInit() {

    this.shop.orders().subscribe({

      next: (r) => {

        this.orders.set(r || []);
        this.loading.set(false);

        if (!r || r.length === 0) {
          this.message.set('No orders yet.');
        }
      },

      error: () => {

        this.loading.set(false);
        this.message.set('Please log in to view orders.');
      }
    });
  }
}
