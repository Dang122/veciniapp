import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, throwError } from 'rxjs';
import { TEST_URL_API } from '../../../enviroments/enviroments';

// Añade el token a las peticiones a la API y vuelve al login cuando la sesión caduca.
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private router: Router) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('token');
    if (!token || !req.url.startsWith(TEST_URL_API)) {
      return next.handle(req);
    }

    return next.handle(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
      catchError((error: HttpErrorResponse) => {
        // En estas rutas un 401 significa contraseña incorrecta, no sesión caducada.
        const passwordCheck = req.url.includes('/login') || req.url.includes('/change-password/');
        if (error.status === 401 && !passwordCheck) {
          localStorage.removeItem('token');
          localStorage.removeItem('auth_user');
          this.router.navigate(['/auth']);
        }
        return throwError(() => error);
      })
    );
  }
}
