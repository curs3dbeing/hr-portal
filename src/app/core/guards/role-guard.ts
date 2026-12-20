import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserRole } from '../models/auth';
import { Session } from '../services/session';

export function roleGuard(allowedRole: UserRole): CanActivateFn {
  return () => {
    const session = inject(Session);
    const router = inject(Router);
    const user = session.user();

    if (!user) {
      return router.createUrlTree(['/login']);
    }

    if (user.role === allowedRole) {
      return true;
    }

    return router.createUrlTree(['/employees']);
  };
}
