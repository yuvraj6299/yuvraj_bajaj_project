import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

const API = 'https://shopease-api-gateway.onrender.com/api';

@Injectable({
  providedIn: 'root'
})
export class ShopService {

  constructor(private http: HttpClient) {}

  // Get all products or search products
  products(search = '') {
    return this.http.get<any[]>(API + '/products', {
      params: search ? { search } : {}
    });
  }

  // Add product to cart
  addCart(p: any) {
    return this.http.post(API + '/cart/items', {
      productId: p.id,
      productName: p.name,
      unitPrice: p.price,
      quantity: 1
    });
  }

  // Get cart items
  cart() {
    return this.http.get<any>(API + '/cart');
  }

  // Update cart quantity
  updateCart(id: number, quantity: number) {
    return this.http.put(API + `/cart/items/${id}`, {
      quantity
    });
  }

  // Remove one item from cart
  removeCart(id: number) {
    return this.http.delete(API + `/cart/items/${id}`);
  }

  // Clear all cart items
  clearCart() {
    return this.http.delete(API + '/cart');
  }

  // Place order
  checkout(total: number) {
    return this.http.post<any>(API + '/orders', {
      total
    });
  }

  // Simulate payment
  pay(orderId: number, amount: number, succeed: boolean) {
    return this.http.post<any>(API + '/payments/simulate', {
      orderId,
      amount,
      succeed
    });
  }

  // Update order status
  updateOrder(id: number, status: string) {
    return this.http.patch(API + `/orders/${id}/status`, {
      status
    });
  }

  // Get all orders
  orders() {
    return this.http.get<any[]>(API + '/orders');
  }
}
