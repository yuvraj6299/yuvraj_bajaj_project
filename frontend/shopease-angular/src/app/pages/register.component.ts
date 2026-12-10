
import { Component } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],

  template: `
    <div class="form-card">

      <h2>Create account</h2>
      <p class="text-secondary">
        Join ShopEase today.
      </p>

      <form [formGroup]="form" (ngSubmit)="submit()">

        <label class="form-label">Full name</label>
        <input
          class="form-control mb-3"
          type="text"
          formControlName="name">

        <label class="form-label">Email</label>
        <input
          class="form-control mb-3"
          type="email"
          formControlName="email">

        <label class="form-label">Password (minimum 8 characters)</label>
        <input
          class="form-control mb-3"
          type="password"
          formControlName="password">

        <label class="form-label">Register As</label>

        <select
          class="form-select mb-3"
          formControlName="role">

          <option value="CUSTOMER">Customer</option>
          <option value="ADMIN">Admin</option>

        </select>

        @if (form.controls.role.value === 'ADMIN') {

          <label class="form-label">
            Admin Registration Code
          </label>

          <input
            class="form-control mb-3"
            type="password"
            formControlName="adminCode"
            placeholder="Enter admin registration code">

          <small class="text-secondary">
            Admin registration requires authorization.
          </small>

        }

        <button
          class="btn btn-primary w-100 mt-3"
          type="submit"
          [disabled]="form.invalid">

          Register

        </button>

      </form>

      <p class="text-danger mt-3">{{ error }}</p>

      <p class="text-success mt-3">{{ message }}</p>

      <p class="mt-3">
        Already registered?
        <a routerLink="/login">Login</a>
      </p>

    </div>
  `
})
export class RegisterComponent {

  error = '';
  message = '';

  form;

  constructor(
    fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {

    this.form = fb.group({

      name: ['', Validators.required],

      email: ['', [
        Validators.required,
        Validators.email
      ]],

      password: ['', [
        Validators.required,
        Validators.minLength(8)
      ]],

      role: ['CUSTOMER', Validators.required],

      adminCode: ['']

    });

  }

  submit(): void {

    this.error = '';
    this.message = '';

    const formData = this.form.getRawValue();

    const registrationData = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role,
      adminCode: formData.role === 'ADMIN'
        ? formData.adminCode
        : ''
    };

    this.auth.register(registrationData).subscribe({

      next: () => {

        this.message = 'Registration successful! Please login.';

        this.router.navigateByUrl('/login');

      },

      error: (err) => {

        console.error(err);

        this.error =
          err.error?.message ||
          'Registration failed. Please check your details.';

      }

    });

  }

}
