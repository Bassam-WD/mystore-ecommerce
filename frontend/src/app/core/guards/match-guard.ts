import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../services/auth-service';

export const matchGuard: CanMatchFn = (route, segments) => {
  if (inject(AuthService).checkIfLogedInWithRole('User')) {
    return true;
  }
  return inject(Router).createUrlTree(['/login'], {
    queryParams: { returnUrl: '/' + segments.join('/') },
  });
};
