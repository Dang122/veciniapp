import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2';
import { api, setupComponents, signIn, signOut, text } from '../../testing/helpers';
import { ReservasAdminComponent } from './reservas-admin.component';

describe('ReservasAdminComponent', () => {
  let fixture: ComponentFixture<ReservasAdminComponent>;
  let http: HttpTestingController;
  let alert: jasmine.Spy;
  const reserva = { id: 9, id_espacio: 3, id_vecino: 5, fecha: '2030-05-10', hora: '10:00:00' };

  beforeEach(() => {
    signIn('admin');
    http = setupComponents();
    alert = spyOn(Swal, 'fire');
    fixture = TestBed.createComponent(ReservasAdminComponent);
    fixture.detectChanges();
    http.expectOne(api('/usuarios/')).flush([{ id: 5, nombre: 'Luis', apellidos: 'Gil' }]);
    http.expectOne(api('/reservas/obtener-espacios')).flush([{ id: 3, nombre: 'Piscina' }]);
    http.expectOne(api('/reservas/obtener-reservas')).flush([reserva]);
    fixture.detectChanges();
  });
  afterEach(signOut);

  it('muestra cada reserva con su espacio y su vecino', () => {
    const page = text(fixture.nativeElement);
    expect(page).toContain('Piscina');
    expect(page).toContain('Luis Gil');
  });

  it('elimina una reserva tras confirmarlo y recarga la lista', async () => {
    alert.and.resolveTo({ isConfirmed: true } as any);
    fixture.componentInstance.eliminarReserva(9);
    await fixture.whenStable();
    const request = http.expectOne(api('/reservas/eliminar-reserva/9'));
    expect(request.request.method).toBe('DELETE');
    request.flush({});
    http.expectOne(api('/reservas/obtener-reservas')).flush([]);
    expect(fixture.componentInstance.reservas).toEqual([]);
  });

  it('no elimina nada si se cancela', async () => {
    alert.and.resolveTo({ isConfirmed: false } as any);
    fixture.componentInstance.eliminarReserva(9);
    await fixture.whenStable();
    http.expectNone(api('/reservas/eliminar-reserva/9'));
    expect(fixture.componentInstance.reservas.length).toBe(1);
  });
});
