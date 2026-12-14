import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { env } from '../../../../environment/env';
import { AuthService } from '../services/auth-service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(env.apiURL)) {
    return next(req);
  }
  const token = inject(AuthService).getTokenAfterCheck();
  if (!token) {
    return next(req);
  }
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
