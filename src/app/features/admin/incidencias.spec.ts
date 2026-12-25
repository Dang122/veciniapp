import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Toast } from '../../shared/ui/toast';
import { api, clickButton, dialog, fillDialog, settle, setupComponents, signIn, signOut, submitDialog, tableText, text } from '../../testing/helpers';
import { IncidenciasAdmin } from './incidencias';

describe('IncidenciasAdmin', () => {
  let fixture: ComponentFixture<IncidenciasAdmin>;
  let http: HttpTestingController;
  let page: HTMLElement;

  beforeEach(async () => {
    signIn('admin');
    http = setupComponents();
    fixture = TestBed.createComponent(IncidenciasAdmin);
    page = fixture.nativeElement;
    fixture.detectChanges();
    // La lista llega antes que los nombres: antes esto rompía la pantalla.
    http.expectOne(api('/incidencias/')).flush([
      { id: 1, descripcion: 'Farola rota', estado: 'Pendiente', fecha: '2026-01-02', residencia: 7, id_vecino: 5 },
      { id: 2, descripcion: 'Gotera', estado: 'Completada', fecha: '2026-01-03', residencia: 7, id_vecino: 5 },
    ]);
    await settle(fixture);
    http.expectOne(api('/reservas/obtener-residencias')).flush([{ id: 7, nombre: 'Los Pinos' }]);
    http.expectOne(api('/usuarios/')).flush([{ id: 5, nombre: 'Luis', apellidos: 'Gil' }]);
    await settle(fixture);
  });
  afterEach(signOut);

  const table = () => tableText(page);
  const tabs = () => Array.from(page.querySelectorAll('.tab')).map((tab) => text(tab as HTMLElement));
  const detail = () => page.querySelector<HTMLElement>('app-incidencia-detalle')!;

  async function openFirst() {
    clickButton(page.querySelector('table')!, 'Farola rota');
    await settle(fixture);
    http.expectOne(api('/incidencias/imagenes_incidencia/1')).flush([]);
    await settle(fixture);
  }

  it('muestra cada incidencia con su residencia, su vecino y los contadores', () => {
    expect(table()).toContain('Farola rota Pendiente Luis Gil Los Pinos');
    expect(tabs()).toEqual(['Todas 2', 'Pendientes 1', 'En proceso 0', 'Completadas 1']);
  });

  it('filtra por estado y por texto sin tener en cuenta mayúsculas', async () => {
    clickButton(page, 'Completadas');
    await settle(fixture);
    expect(table()).not.toContain('Farola rota');
    clickButton(page, 'Todas');
    const search = page.querySelector<HTMLInputElement>('input[type=search]')!;
    search.value = 'FAROLA';
    search.dispatchEvent(new Event('input'));
    await settle(fixture);
    expect(table()).not.toContain('Gotera');
  });

  it('cambia el estado y actualiza los contadores', async () => {
    await openFirst();
    clickButton(detail(), 'En proceso');
    const request = http.expectOne(api('/incidencias/modificar_estado'));
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ id_incidencia: 1, status: 'En proceso' });
    request.flush({});
    await settle(fixture);
    expect(tabs()).toEqual(['Todas 2', 'Pendientes 0', 'En proceso 1', 'Completadas 1']);
  });

  it('conserva el estado si la API falla', async () => {
    await openFirst();
    clickButton(detail(), 'Completada');
    http.expectOne(api('/incidencias/modificar_estado')).flush({}, { status: 500, statusText: 'Error' });
    await settle(fixture);
    expect(tabs()[1]).toBe('Pendientes 1');
    expect(TestBed.inject(Toast).messages()[0].kind).toBe('error');
  });

  it('elimina la incidencia, cierra el detalle y actualiza los contadores', async () => {
    await openFirst();
    clickButton(detail(), 'Eliminar');
    await settle(fixture);
    clickButton(dialog(), 'Eliminar incidencia');
    await settle(fixture);
    http.expectOne(api('/incidencias/delete/1')).flush({});
    await settle(fixture);
    expect(detail()).toBeNull();
    expect(tabs()[0]).toBe('Todas 1');
    expect(tabs()[1]).toBe('Pendientes 0');
  });

  it('edita la descripción', async () => {
    await openFirst();
    clickButton(detail(), 'Editar');
    await settle(fixture);
    fillDialog({ descripcion: 'Farola del portal rota' });
    submitDialog();
    const request = http.expectOne(api('/incidencias/1/descripcion'));
    expect(request.request.body).toEqual({ descripcion: 'Farola del portal rota' });
    request.flush({});
    await settle(fixture);
    expect(table()).toContain('Farola del portal rota');
  });

  it('crea una incidencia con su residencia', async () => {
    clickButton(page, 'Nueva incidencia');
    await settle(fixture);
    fillDialog({ description: 'Puerta rota', idResidencia: 'Los Pinos' });
    submitDialog();
    const body = http.expectOne(api('/incidencias/crear_incidencia')).request.body as FormData;
    expect(body.get('description')).toBe('Puerta rota');
    expect(body.get('idResidencia')).toBe('7');
    expect(body.get('status')).toBe('Pendiente');
    clickButton(dialog(), 'Cancelar');
  });
});
