import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TEST_URL_API } from '../../enviroments/enviroments';

// Solo para specs: prepara las dependencias de las pantallas con una API simulada.
export function setupComponents(): HttpTestingController {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), NgbActiveModal],
  });
  return TestBed.inject(HttpTestingController);
}

export const api = (path: string) => `${TEST_URL_API}${path}`;

export function signIn(rol: 'admin' | 'user' = 'user') {
  localStorage.setItem('token', 'token-de-prueba');
  localStorage.setItem(
    'auth_user',
    JSON.stringify({ id: 'id-firmado', name: 'Ana', email: 'ana@example.com', rol, residencia: 7 }),
  );
}

export function signOut() {
  localStorage.removeItem('token');
  localStorage.removeItem('auth_user');
}

export const text = (element: HTMLElement) => (element.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Espera a que los `resource` de la pantalla entreguen sus datos y la vuelve a pintar. */
export async function settle(fixture: ComponentFixture<unknown>) {
  await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve));
  fixture.detectChanges();
}
