import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { User } from '../services/user';

export const authGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const userService = inject(User);

  const sessionId = sessionStorage.getItem('sessionId');
  const savedRole = sessionStorage.getItem('role');

  if (!sessionId || !savedRole) {
    return of(router.createUrlTree(['/']));
  }

  const expectedRole = route.data?.['role'];

  return userService.checkSession(sessionId).pipe(
    map((res: any): boolean | UrlTree => {
      if (!res?.active || !res?.role) {
        sessionStorage.clear();
        return router.createUrlTree(['/']);
      }

      if (expectedRole && res.role !== expectedRole) {
        sessionStorage.clear();
        return router.createUrlTree(['/']);
      }

      sessionStorage.setItem('role', res.role);
      return true;
    }),
    catchError(() => {
      sessionStorage.clear();
      return of(router.createUrlTree(['/']));
    })
  );
};
