import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { filter, fromEvent } from 'rxjs';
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

  constructor() {
    // Las demás pestañas comparten el token: al entrar o salir en una, esta debe seguir la misma cuenta.
    fromEvent<StorageEvent>(window, 'storage')
      .pipe(filter(({ key }) => key === 'auth_user' || key === null), takeUntilDestroyed())
      .subscribe(() => this.syncFromStorage());
  }

  start(token: string, datos: UsuarioSesion) {
    localStorage.setItem('token', token);
    localStorage.setItem('auth_user', JSON.stringify({ token, ...datos }));
    this.current.set(datos);
  }

  /** Refleja en la sesión los cambios hechos en el perfil. */
  update(changes: Pick<UsuarioSesion, 'name' | 'email'>) {
    const user = storedUser();
    if (!user) return;
    localStorage.setItem('auth_user', JSON.stringify({ ...user, ...changes }));
    this.current.set({ ...user, ...changes });
  }

  end() {
    localStorage.removeItem('token');
    localStorage.removeItem('auth_user');
    this.current.set(null);
    this.router.navigate(['/auth']);
  }

  private async syncFromStorage() {
    const previous = this.current()?.id;
    const user = storedUser();
    this.current.set(user);
    if (user?.id === previous) return;

    // Pasar por el login descarta la pantalla abierta, que tiene datos de la cuenta anterior.
    await this.router.navigateByUrl('/auth');
    if (user) await this.router.navigateByUrl(this.isAdmin() ? '/components/dashboard' : '/components/dashboard-user');
  }
}
