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

  const shell = routes.find((route) => route.path === 'components')!.children!.find((route) => route.path === '')!;
  const isProtected = (route: Route) =>
    !!route.canActivate?.includes(roleGuard) && route.data?.['expectedRole'] === 'admin';

  it('protege todas las pantallas de administración', () => {
    expect(shell.children!.filter(isProtected).map((route) => route.path).sort()).toEqual([
      'anuncios', 'dashboard', 'incidencias', 'reservas-admin', 'residencias', 'users',
    ]);
    expect(shell.children!.filter((route) => !isProtected(route)).map((route) => route.path).sort()).toEqual([
      'dashboard-user', 'incidencia', 'perfil', 'reserva',
    ]);
  });

  it('exige sesión en todas las pantallas', () => {
    expect(shell.canActivate).toEqual([sessionGuard]);
    const enterShell = () => TestBed.runInInjectionContext(() => sessionGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
    expect(String(enterShell())).toBe('/auth');
  });

  it('deja pasar con sesión', () => {
    signIn();
    expect(TestBed.runInInjectionContext(() => sessionGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot))).toBeTrue();
  });
});
