
import { inject } from '@angular/core';
import {
  CanActivateFn,
  Router
} from '@angular/router';

import { AuthService } from './auth.service';

// Check whether the user is logged in
export const authGuard: CanActivateFn = () => {

  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.token()) {
    return true;
  }

  return router.createUrlTree(['/login']);

};

// Check whether the user has the required role
export const roleGuard: CanActivateFn = (route) => {

  const auth = inject(AuthService);
  const router = inject(Router);

  const requiredRole = route.data['role'];
  const user = auth.user();

  if (!auth.token() || !user) {
    return router.createUrlTree(['/login']);
  }

  if (user.role === requiredRole) {
    return true;
  }

  // Redirect to the correct area
  if (user.role === 'ADMIN') {
    return router.createUrlTree(['/admin']);
  }

  return router.createUrlTree(['/products']);

};

// Prevent logged-in users from opening login/register
export const guestGuard: CanActivateFn = () => {

  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.token()) {
    return true;
  }

  const user = auth.user();

  if (user?.role === 'ADMIN') {
    return router.createUrlTree(['/admin']);
  }

  return router.createUrlTree(['/products']);

};
