import { HttpInterceptorFn } from '@angular/common/http';

import { readBearerTokenFromStorage } from './token-storage';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const path = new URL(req.url, 'http://local').pathname;
  if (path.includes('/auth/login') || path.includes('/auth/register')) {
    return next(req);
  }

  const token = readBearerTokenFromStorage();
  if (!token || req.headers.has('Authorization')) {
    return next(req);
  }

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
