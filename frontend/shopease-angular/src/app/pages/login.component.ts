
import { Component, OnDestroy, signal } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],

  template: `

    <!-- ERROR POPUP -->
    @if (error()) {
      <div class="login-toast" role="alert">

        <div class="toast-icon">!</div>

        <div class="toast-content">
          <strong>Login Failed</strong>
          <p>{{ error() }}</p>
        </div>

        <button
          type="button"
          class="toast-close"
          (click)="clearError()">
          ×
        </button>

      </div>
    }

    <!-- LOGIN FORM -->
    <div class="form-card">

      <h2>Welcome back</h2>

      <p class="text-secondary">
        Sign in to your ShopEase account.
      </p>

      <form [formGroup]="form" (ngSubmit)="submit()">

        <label class="form-label">Email</label>

        <input
          class="form-control mb-3"
          type="email"
          placeholder="Enter your email"
          formControlName="email">

        <label class="form-label">Password</label>

        <input
          class="form-control mb-3"
          type="password"
          placeholder="Enter your password"
          formControlName="password">

        <button
          class="btn btn-primary w-100"
          type="submit"
          [disabled]="form.invalid || loading()">

          {{ loading() ? 'Signing in...' : 'Login' }}

        </button>

      </form>

      <p class="mt-3">
        New here?
        <a routerLink="/register">Create an account</a>
      </p>

    </div>
  `,

  styles: [`

    .login-toast {
      position: fixed !important;
      top: 85px !important;
      right: 25px !important;
      z-index: 999999 !important;

      display: flex;
      align-items: center;
      gap: 13px;

      width: min(370px, calc(100vw - 30px));
      padding: 16px;

      background: #191421;
      border: 1px solid #ef4444;
      border-radius: 12px;

      color: white;

      box-shadow: 0 8px 30px rgba(239, 68, 68, 0.25);

      animation: toastSlideIn 0.3s ease;
    }

    .toast-icon {
      min-width: 34px;
      height: 34px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: #dc2626;
      color: white;
      font-size: 20px;
      font-weight: bold;
    }

    .toast-content {
      flex: 1;
    }

    .toast-content strong {
      color: #fca5a5;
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
      .login-toast {
        top: 75px !important;
        right: 15px !important;
      }
    }

  `]
})

export class LoginComponent implements OnDestroy {

  error = signal('');

  loading = signal(false);

  private errorTimer: ReturnType<typeof setTimeout> | undefined;

  form;

  constructor(
    fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {

    this.form = fb.group({

      email: ['', [Validators.required, Validators.email]],

      password: ['', Validators.required]

    });

  }

  submit(): void {

    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.clearError();

    this.loading.set(true);

    this.auth.login(this.form.getRawValue())
      .pipe(
        finalize(() => {
          this.loading.set(false);
        })
      )
      .subscribe({

        next: (response) => {

          const role = response?.user?.role;

          if (role === 'ADMIN') {

            this.router.navigateByUrl('/admin');

          } else if (role === 'CUSTOMER') {

            this.router.navigateByUrl('/products');

          } else {

            this.auth.logout();

            this.showError('Unable to sign in. Please try again.');

          }

        },

        error: (err) => {

          console.log('LOGIN ERROR:', err);

          const message =
            err?.error?.message ||
            'Invalid email or password. Please try again.';

          this.showError(message);

        }

      });

  }

  showError(message: string): void {

    this.clearError();

    this.error.set(message);

    this.errorTimer = setTimeout(() => {
      this.error.set('');
      this.errorTimer = undefined;
    }, 3000);

  }

  clearError(): void {

    if (this.errorTimer) {
      clearTimeout(this.errorTimer);
      this.errorTimer = undefined;
    }

    this.error.set('');

  }

  ngOnDestroy(): void {
    this.clearError();
  }

}
