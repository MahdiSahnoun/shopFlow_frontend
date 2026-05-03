import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  console.log('AuthGuard: Checking if logged in...', authService.isLoggedIn());

  if (authService.isLoggedIn()) {
    return true;
  }
  console.log('AuthGuard: Not logged in, redirecting to /login');
  return router.createUrlTree(['/login']);
};

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const expectedRole = route.data['role'];
  
  console.log('RoleGuard: Expected role:', expectedRole, 'User role:', authService.currentUser()?.role);

  if (authService.isLoggedIn() && authService.hasRole(expectedRole)) {
    return true;
  }
  return router.createUrlTree(['/portal/dashboard']);
};
