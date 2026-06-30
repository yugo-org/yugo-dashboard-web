import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { AuthService } from '@core/auth/auth-service';
import { environment } from '../../../environments/environment';

function isAuthEndpoint(url: string): boolean {
  return (
    url.includes('/api/v1/auth/login') ||
    url.includes('/api/v1/auth/register') ||
    url.includes('/api/v1/auth/otp/') ||
    url.includes('/api/v1/auth/password/') ||
    url.includes('/api/v1/auth/refresh')
  );
}

function isOwnApi(url: string): boolean {
  return url.startsWith(environment.apiBase) || url.startsWith('/api/');
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!isOwnApi(req.url)) {
    return next(req);
  }

  const token = authService.accessToken();
  const authReq = req.clone({
    withCredentials: true,
    setHeaders: token && !isAuthEndpoint(req.url) ? { Authorization: `Bearer ${token}` } : {},
  });

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401 || isAuthEndpoint(req.url)) {
        return throwError(() => error);
      }

      return from(authService.refreshAccessToken()).pipe(
        switchMap((refreshResponse) => {
          const retry = req.clone({
            withCredentials: true,
            setHeaders: { Authorization: `Bearer ${refreshResponse.accessToken}` },
          });
          return next(retry);
        }),
        catchError((refreshError) => {
          authService.clearSession();
          void router.navigate(['/login']);
          return throwError(() => refreshError);
        })
      );
    })
  );
};
