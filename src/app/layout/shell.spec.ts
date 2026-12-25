import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { clickButton, setupComponents, signIn, signOut } from '../testing/helpers';
import { Shell } from './shell';

describe('Shell', () => {
  afterEach(signOut);

  function render(rol: 'admin' | 'user') {
    signIn(rol);
    setupComponents();
    const fixture = TestBed.createComponent(Shell);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }
  const links = (page: HTMLElement) =>
    Array.from(page.querySelectorAll('nav')).map((nav) => Array.from(nav.querySelectorAll('a')).map((a) => a.getAttribute('href')!.split('/').pop()));

  it('ofrece al vecino solo sus pantallas', () => {
    for (const nav of links(render('user'))) expect(nav).toEqual(['dashboard-user', 'reserva', 'incidencia', 'perfil']);
  });

  it('ofrece al administrador las de gestión', () => {
    expect(links(render('admin'))).toEqual([['dashboard', 'incidencias', 'reservas-admin', 'anuncios', 'users', 'residencias']]);
  });

  it('cierra la sesión y vuelve al login', () => {
    const page = render('admin');
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    clickButton(page, 'Cerrar sesión');
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('auth_user')).toBeNull();
    expect(navigate).toHaveBeenCalledOnceWith(['/auth']);
  });
});
