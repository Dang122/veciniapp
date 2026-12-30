import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { TEST_URL_API } from '../../../enviroments/enviroments';
import { Session } from '../session';

// Añade el token a las peticiones a la API y vuelve al login cuando la sesión caduca.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(Session);
  const token = localStorage.getItem('token');
  if (!token || !req.url.startsWith(TEST_URL_API)) {
    return next(req);
  }

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError((error: HttpErrorResponse) => {
      // En estas rutas un 401 significa contraseña incorrecta, no sesión caducada.
      const passwordCheck = req.url.includes('/login') || req.url.includes('/change-password/');
      if (error.status === 401 && !passwordCheck) {
        session.end();
      }
      return throwError(() => error);
    }),
  );
};
