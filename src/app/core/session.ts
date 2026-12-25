import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { UsuarioSesion } from './modelos/modelos';

function storedUser(): UsuarioSesion | null {
  const user = localStorage.getItem('auth_user');
  return user ? JSON.parse(user) : null;
}

@Injectable({ providedIn: 'root' })
export class Session {
  private router = inject(Router);
  private current = signal(storedUser());

  readonly user = this.current.asReadonly();
  readonly isAdmin = computed(() => this.current()?.rol === 'admin');

  start(token: string, datos: UsuarioSesion) {
    localStorage.setItem('token', token);
    localStorage.setItem('auth_user', JSON.stringify({ token, ...datos }));
    this.current.set(datos);
  }

  end() {
    localStorage.removeItem('token');
    localStorage.removeItem('auth_user');
    this.current.set(null);
    this.router.navigate(['/auth']);
  }
}
