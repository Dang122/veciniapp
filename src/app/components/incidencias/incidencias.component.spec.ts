import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2';
import { api, setupComponents, signIn, signOut, text } from '../../testing/helpers';
import { IncidenciasComponent } from './incidencias.component';

describe('IncidenciasComponent', () => {
  let fixture: ComponentFixture<IncidenciasComponent>;
  let http: HttpTestingController;
  let alert: jasmine.Spy;

  beforeEach(() => {
    signIn('admin');
    http = setupComponents();
    alert = spyOn(Swal, 'fire').and.resolveTo({ isConfirmed: true } as any);
    fixture = TestBed.createComponent(IncidenciasComponent);
    fixture.detectChanges();
    http.expectOne(api('/reservas/obtener-residencias')).flush([{ id: 7, nombre: 'Los Pinos' }]);
    http.expectOne(api('/usuarios/')).flush([{ id: 5, nombre: 'Luis', apellidos: 'Gil' }]);
    http.expectOne(api('/incidencias/')).flush([
      { id: 1, descripcion: 'Farola rota', estado: 'Pendiente', residencia: 7, id_vecino: 5, id_administrador: null },
      { id: 2, descripcion: 'Gotera', estado: 'Completada', residencia: 7, id_vecino: 5, id_administrador: null },
    ]);
    fixture.detectChanges();
  });
  afterEach(signOut);

  const counters = () => {
    const { pendientes, enProceso, completadas } = fixture.componentInstance;
    return [pendientes, enProceso, completadas];
  };
  const toggle = (index: number) =>
    fixture.componentInstance.toggleEstado(new Event('click'), fixture.componentInstance.incidencias[index]);

  it('muestra cada incidencia con su residencia, su vecino y los contadores', () => {
    const row = text(fixture.nativeElement.querySelector('tbody tr'));
    expect(row).toContain('Farola rota');
    expect(row).toContain('Los Pinos');
    expect(row).toContain('Luis Gil');
    expect(counters()).toEqual([1, 0, 1]);
  });

  it('avanza el estado y actualiza los contadores', () => {
    toggle(0);
    const request = http.expectOne(api('/incidencias/modificar_estado'));
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ id_incidencia: 1, status: 'En proceso' });
    request.flush({ message: 'Hecho' });
    expect(counters()).toEqual([0, 1, 1]);
    expect(alert.calls.mostRecent().args[0].icon).toBe('success');
  });

  it('vuelve a Pendiente después de Completada', () => {
    toggle(1);
    expect(http.expectOne(api('/incidencias/modificar_estado')).request.body.status).toBe('Pendiente');
  });

  it('conserva el estado si la API falla', () => {
    spyOn(console, 'error');
    toggle(0);
    http.expectOne(api('/incidencias/modificar_estado')).flush({}, { status: 500, statusText: 'Error' });
    expect(counters()).toEqual([1, 0, 1]);
    expect(alert.calls.mostRecent().args[0].icon).toBe('error');
  });
});
