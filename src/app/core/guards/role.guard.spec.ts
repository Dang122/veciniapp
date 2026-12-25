import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Route, Router, RouterStateSnapshot } from '@angular/router';
import { routes } from '../../app.routes';
import { signIn, signOut } from '../../testing/helpers';
import { roleGuard } from './role.guard';
import { sessionGuard } from './session.guard';

describe('roleGuard', () => {
  let navigate: jasmine.Spy;

  beforeEach(() => {
    signOut();
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });
  afterEach(signOut);

  const enter = () => {
    const route = { data: { expectedRole: 'admin' } } as unknown as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(() => roleGuard(route, {} as RouterStateSnapshot));
  };

  it('deja pasar al administrador', () => {
    signIn('admin');
    expect(enter()).toBeTrue();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('manda al vecino a la página de error', () => {
    signIn('user');
    expect(enter()).toBeFalse();
    expect(navigate).toHaveBeenCalledOnceWith(['/error_404']);
  });

  it('no deja pasar sin sesión', () => {
    expect(enter()).toBeFalse();
    expect(navigate).toHaveBeenCalledOnceWith(['/error_404']);
  });

  it('protege todas las pantallas de administración', () => {
    const screens = routes.find((route) => route.path === 'components')!.children!;
    const isProtected = (route: Route) =>
      !!route.canActivate?.includes(roleGuard) && route.data?.['expectedRole'] === 'admin';
    expect(screens.filter(isProtected).map((route) => route.path).sort()).toEqual([
      'anuncios', 'dashboard', 'incidencias', 'reservas-admin', 'residencias', 'users',
    ]);
    expect(screens.filter((route) => route.path && !isProtected(route)).map((route) => route.path)).toEqual(['error_404']);
  });

  it('exige sesión en el resto de pantallas', () => {
    const shell = routes.find((route) => route.path === 'components')!.children!.find((route) => route.path === '')!;
    expect(shell.canActivate).toEqual([sessionGuard]);
    expect(shell.children!.map((route) => route.path).sort()).toEqual(['dashboard-user', 'incidencia', 'perfil', 'reserva']);

    const enterShell = () => TestBed.runInInjectionContext(() => sessionGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
    expect(String(enterShell())).toBe('/auth');
  });

  it('deja pasar con sesión', () => {
    signIn();
    expect(TestBed.runInInjectionContext(() => sessionGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot))).toBeTrue();
  });
});
