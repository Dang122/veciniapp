import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ComponentsModule } from '../components/components.module';
import { TEST_URL_API } from '../../enviroments/enviroments';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

// Solo para specs: monta las pantallas con sus dependencias reales y una API simulada.
export function setupComponents(): HttpTestingController {
  TestBed.configureTestingModule({
    imports: [ComponentsModule, RouterTestingModule],
    providers: [NgbActiveModal, provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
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
