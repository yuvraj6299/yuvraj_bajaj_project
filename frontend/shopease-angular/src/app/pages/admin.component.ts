
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { timeout, finalize } from 'rxjs';

interface Product {
  id?: number;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  imageUrl?: string;
  active?: boolean;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],

  template: `
    <div class="admin-container">

      <!-- Header -->
      <div class="header">
        <div>
          <h2>ShopEase Admin Dashboard</h2>
          <p>Manage your e-commerce application</p>
        </div>

        <a routerLink="/products" class="btn primary">
          View Catalogue
        </a>
      </div>

      <!-- Dashboard Cards -->
      <div class="dashboard">

        <div class="card blue">
          <h3>Total Products</h3>
          <h1>{{ products.length }}</h1>
          <p>Products available</p>
        </div>

        <div class="card green">
          <h3>Total Categories</h3>
          <h1>{{ totalCategories }}</h1>
          <p>Available categories</p>
        </div>

        <div class="card orange">
          <h3>Total Stock</h3>
          <h1>{{ totalStock }}</h1>
          <p>Units available</p>
        </div>

      </div>

      <!-- Messages -->
      <div class="success" *ngIf="successMessage">
        {{ successMessage }}
      </div>

      <div class="error" *ngIf="errorMessage">
        {{ errorMessage }}
      </div>

      <!-- Add / Edit Product -->
      <div class="panel">

        <h3>{{ editing ? 'Edit Product' : 'Add New Product' }}</h3>

        <form (ngSubmit)="saveProduct()">

          <div class="form-grid">

            <div>
              <label>Product Name</label>
              <input
                type="text"
                name="name"
                [(ngModel)]="product.name"
                placeholder="Enter product name"
                required>
            </div>

            <div>
              <label>Category</label>
              <input
                type="text"
                name="category"
                [(ngModel)]="product.category"
                placeholder="Enter category"
                required>
            </div>

            <div>
              <label>Price</label>
              <input
                type="number"
                name="price"
                [(ngModel)]="product.price"
                min="0.01"
                step="0.01"
                required>
            </div>

            <div>
              <label>Stock</label>
              <input
                type="number"
                name="stock"
                [(ngModel)]="product.stock"
                min="0"
                required>
            </div>

            <div class="full">
              <label>Image URL</label>
              <input
                type="text"
                name="imageUrl"
                [(ngModel)]="product.imageUrl"
                placeholder="Enter image URL">
            </div>

            <div class="full">
              <label>Description</label>
              <textarea
                name="description"
                [(ngModel)]="product.description"
                placeholder="Enter product description"
                rows="3">
              </textarea>
            </div>

          </div>

          <div class="buttons">

            <button type="submit" class="btn primary">
              {{ editing ? 'Update Product' : 'Add Product' }}
            </button>

            <button
              type="button"
              class="btn secondary"
              (click)="resetForm()">
              Clear
            </button>

          </div>

        </form>
      </div>

      <!-- Manage Products -->
      <div class="panel">

        <div class="table-header">
          <h3>Manage Products</h3>

          <button
            class="btn secondary"
            (click)="loadProducts()"
            [disabled]="loading">
            {{ loading ? 'Loading...' : 'Refresh' }}
          </button>
        </div>

        <p *ngIf="loading">Loading products...</p>

        <div class="table-wrapper" *ngIf="!loading">

          <table>

            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              <tr *ngFor="let item of products">

                <td>{{ item.id }}</td>
                <td>{{ item.name }}</td>
                <td>{{ item.category }}</td>
                <td>{{ item.price | currency:'INR' }}</td>
                <td>{{ item.stock }}</td>

                <td>
                  <button
                    class="btn edit"
                    (click)="editProduct(item)">
                    Edit
                  </button>

                  <button
                    class="btn delete"
                    (click)="deleteProduct(item.id)">
                    Delete
                  </button>
                </td>

              </tr>

              <tr *ngIf="products.length === 0">
                <td colspan="6" class="empty">
                  No products found.
                </td>
              </tr>

            </tbody>

          </table>

        </div>
      </div>

    </div>
  `,

  styles: [`

    .admin-container {
      max-width: 1200px;
      margin: 30px auto;
      padding: 0 20px;
    }

    .header,
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 25px;
    }

    .header h2 {
      color: #172b4d;
    }

    .header p {
      color: #64748b;
    }

    .dashboard {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      margin-bottom: 25px;
    }

    .card {
      background: white;
      padding: 22px;
      border-radius: 10px;
      box-shadow: 0 2px 8px #00000012;
      border-left: 5px solid;
    }

    .card h1 {
      font-size: 30px;
      margin: 12px 0;
    }

    .card p {
      color: #64748b;
    }

    .blue {
      border-color: #3b82f6;
    }

    .green {
      border-color: #10b981;
    }

    .orange {
      border-color: #f59e0b;
    }

    .panel {
      background: white;
      padding: 25px;
      margin-bottom: 25px;
      border-radius: 10px;
      box-shadow: 0 2px 8px #00000012;
    }

    .panel h3 {
      color: #172b4d;
      margin-top: 0;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
    }

    .form-grid > div {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }

    label {
      font-weight: 600;
      color: #334155;
    }

    input,
    textarea {
      padding: 11px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-size: 14px;
    }

    .full {
      grid-column: 1 / -1;
    }

    .buttons {
      display: flex;
      gap: 10px;
      margin-top: 20px;
    }

    .btn {
      display: inline-block;
      padding: 10px 16px;
      border: none;
      border-radius: 6px;
      color: white;
      text-decoration: none;
      cursor: pointer;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .primary {
      background: #2563eb;
    }

    .secondary {
      background: #64748b;
    }

    .edit {
      background: #0d9488;
      margin-right: 5px;
    }

    .delete {
      background: #dc2626;
    }

    .table-wrapper {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 15px;
    }

    th,
    td {
      padding: 13px;
      text-align: left;
      border-bottom: 1px solid #e2e8f0;
    }

    th {
      background: #f1f5f9;
    }

    .empty {
      text-align: center;
      color: #64748b;
    }

    .success,
    .error {
      padding: 12px;
      margin-bottom: 15px;
      border-radius: 6px;
    }

    .success {
      background: #dcfce7;
      color: #166534;
    }

    .error {
      background: #fee2e2;
      color: #991b1b;
    }

    @media (max-width: 700px) {

      .dashboard,
      .form-grid {
        grid-template-columns: 1fr;
      }

      .full {
        grid-column: auto;
      }

      .header {
        flex-direction: column;
        align-items: flex-start;
      }

    }

  `]
})

export class AdminComponent implements OnInit {

  private apiUrl = 'https://shopease-api-gateway.onrender.com/api/products';
  products: Product[] = [];

  product: Product = this.emptyProduct();

  editing = false;
  loading = false;

  successMessage = '';
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  // Empty product object
  emptyProduct(): Product {
    return {
      name: '',
      description: '',
      price: 0,
      category: '',
      stock: 0,
      imageUrl: ''
    };
  }

  // Load all products
  loadProducts(): void {

    this.loading = true;
    this.errorMessage = '';

    this.cdr.markForCheck();

    this.http.get<Product[]>(this.apiUrl)
      .pipe(
        timeout(10000),

        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({

        next: (data) => {

          console.log('Products received:', data);

          this.products = data;
          this.loading = false;

          this.cdr.markForCheck();
        },

        error: (err) => {

          console.error('Product API Error:', err);

          if (err.name === 'TimeoutError') {

            this.errorMessage =
              'Request timed out. Check API Gateway and Product Service.';

          } else {

            this.errorMessage =
              'Unable to load products. HTTP Status: ' + err.status;

          }

          this.loading = false;
          this.cdr.markForCheck();
        }

      });
  }

  // Add or update product
  saveProduct(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.product.name.trim() ||
      !this.product.category.trim() ||
      this.product.price <= 0 ||
      this.product.stock < 0
    ) {

      this.errorMessage = 'Please enter valid product details.';
      return;
    }

    const request =
      this.editing && this.product.id !== undefined

        ? this.http.put(
            `${this.apiUrl}/${this.product.id}`,
            this.product
          )

        : this.http.post(
            this.apiUrl,
            this.product
          );

    request.subscribe({

      next: () => {

        this.successMessage = this.editing
          ? 'Product updated successfully.'
          : 'Product added successfully.';

        this.resetForm();
        this.loadProducts();

      },

      error: (err) => {

        console.error('Save product error:', err);

        this.errorMessage =
          'Unable to save product. HTTP Status: ' + err.status;

      }

    });
  }

  // Edit product
  editProduct(item: Product): void {

    this.product = { ...item };

    this.editing = true;

    this.successMessage = '';
    this.errorMessage = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

  // Delete product
  deleteProduct(id?: number): void {

    if (id === undefined) {
      return;
    }

    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    this.http.delete(`${this.apiUrl}/${id}`).subscribe({

      next: () => {

        this.successMessage = 'Product deleted successfully.';

        this.loadProducts();

      },

      error: (err) => {

        console.error('Delete product error:', err);

        this.errorMessage =
          'Unable to delete product. HTTP Status: ' + err.status;

      }

    });

  }

  // Clear form
  resetForm(): void {

    this.product = this.emptyProduct();

    this.editing = false;

    this.successMessage = '';
    this.errorMessage = '';

  }

  // Count unique categories
  get totalCategories(): number {

    return new Set(
      this.products
        .map(p => p.category?.trim())
        .filter(category => !!category)
    ).size;

  }

  // Calculate total stock
  get totalStock(): number {

    return this.products.reduce(
      (total, p) => total + Number(p.stock || 0),
      0
    );

  }

}
