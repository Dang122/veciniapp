import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TEST_URL_API } from '../../enviroments/enviroments';

// Solo para specs: prepara las dependencias de las pantallas con una API simulada.
export function setupComponents(): HttpTestingController {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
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

/** Texto de la primera tabla, con las celdas separadas por espacios. */
export const tableText = (page: HTMLElement) =>
  Array.from(page.querySelector('table')!.querySelectorAll<HTMLElement>('tbody :is(th, td)')).map(text).join(' ');

/** Diálogo abierto: formulario o pregunta de confirmación. */
export const dialog = () => document.querySelector<HTMLElement>('.cdk-dialog-container')!;

/** Escribe o elige valores en el formulario del diálogo; en los desplegables se indica el texto de la opción. */
export function fillDialog(values: Record<string, string>) {
  for (const [name, value] of Object.entries(values)) {
    const field = dialog().querySelector<HTMLInputElement | HTMLSelectElement>('#f-' + name)!;
    if (field instanceof HTMLSelectElement) {
      field.selectedIndex = Array.from(field.options).findIndex((option) => option.text === value);
      field.dispatchEvent(new Event('change'));
    } else {
      field.value = value;
      field.dispatchEvent(new Event('input'));
    }
  }
}

export const submitDialog = () => dialog().querySelector('form')!.dispatchEvent(new Event('submit'));

export function clickButton(root: HTMLElement, name: string) {
  const button = Array.from(root.querySelectorAll('button')).find((item) => (item.ariaLabel ?? text(item)).startsWith(name));
  if (!button) throw new Error(`No hay ningún botón «${name}»`);
  button.click();
}
