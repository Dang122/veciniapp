import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { signIn, signOut } from '../testing/helpers';
import { Session } from './session';

describe('Session', () => {
  let session: Session;
  let visited: string[];

  beforeEach(() => {
    signIn();
    session = TestBed.inject(Session);
    visited = [];
    spyOn(TestBed.inject(Router), 'navigateByUrl').and.callFake(async (url) => !!visited.push(String(url)));
  });
  afterEach(signOut);

  /** Simula un cambio hecho en otra pestaña: el navegador solo avisa a las demás. */
  async function otherTab(user: object | null, key: string | null = 'auth_user') {
    if (user) localStorage.setItem('auth_user', JSON.stringify(user));
    else signOut();
    window.dispatchEvent(new StorageEvent('storage', { key }));
    await new Promise((resolve) => setTimeout(resolve));
  }

  it('pasa a la cuenta que entra en otra pestaña y abre su inicio', async () => {
    await otherTab({ id: 'otro-id', name: 'Luis', email: 'luis@example.com', rol: 'admin', residencia: 9 });
    expect(session.user()).toEqual(jasmine.objectContaining({ id: 'otro-id', residencia: 9 }));
    expect(visited).toEqual(['/auth', '/components/dashboard']);
  });

  it('vuelve al login si se cierra la sesión en otra pestaña', async () => {
    await otherTab(null);
    expect(session.user()).toBeNull();
    expect(visited).toEqual(['/auth']);
  });

  it('no cambia de pantalla si es la misma sesión u otro dato guardado', async () => {
    await otherTab({ ...session.user(), name: 'Eva' });
    expect(session.user()?.name).toBe('Eva');
    await otherTab({ id: 'otro-id' }, 'otra-clave');
    expect(session.user()?.id).toBe('id-firmado');
    expect(visited).toEqual([]);
  });

  it('actualiza los datos y conserva el resto de la sesión guardada', () => {
    localStorage.setItem('auth_user', JSON.stringify({ token: 'token-de-prueba', ...session.user() }));
    session.update({ name: 'Eva', email: 'eva@example.com' });
    expect(session.user()).toEqual(jasmine.objectContaining({ id: 'id-firmado', name: 'Eva', email: 'eva@example.com' }));
    expect(JSON.parse(localStorage.getItem('auth_user')!)).toEqual({
      token: 'token-de-prueba', id: 'id-firmado', name: 'Eva', email: 'eva@example.com', rol: 'user', residencia: 7,
    });
  });
});
