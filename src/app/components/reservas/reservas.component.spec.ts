import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2';
import { api, setupComponents, signIn, signOut, text } from '../../testing/helpers';
import { ReservasComponent } from './reservas.component';

describe('ReservasComponent', () => {
  let fixture: ComponentFixture<ReservasComponent>;
  let http: HttpTestingController;
  let alert: jasmine.Spy;
  const history = api('/reservas/reservas-anteriores/id-firmado');
  const hours = api('/reservas/horas-disponibles?fecha=2030-05-10&idEspacio=3');

  beforeEach(() => {
    signIn();
    http = setupComponents();
    alert = spyOn(Swal, 'fire').and.resolveTo({ isConfirmed: true } as any);
    fixture = TestBed.createComponent(ReservasComponent);
    fixture.detectChanges();
    http.expectOne(api('/reservas/obtener-espacios')).flush([{ id: 3, nombre: 'Piscina' }]);
    http.expectOne(history).flush([{ fecha: '2026-01-02', hora: '10:00:00', espacio: 'Gimnasio' }]);
    fixture.detectChanges();
  });
  afterEach(signOut);

  function change(selector: string, value: string) {
    const field = fixture.nativeElement.querySelector(selector) as HTMLInputElement;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function fillAndSubmit() {
    change('#fecha', '2030-05-10');
    change('#espacioId', '3');
    http.expectOne(hours).flush({ horasDisponibles: ['09:00:00', '10:00:00'] });
    fixture.detectChanges();
    change('#hora', '10:00:00');
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    return http.expectOne(api('/reservas/guardar-reserva'));
  }

  it('muestra los espacios y las reservas anteriores', () => {
    expect(text(fixture.nativeElement.querySelector('#espacioId'))).toContain('Piscina');
    expect(text(fixture.nativeElement)).toContain('Gimnasio');
  });

  it('no deja reservar con el formulario incompleto', () => {
    expect(fixture.nativeElement.querySelector('button[type=submit]').disabled).toBeTrue();
  });

  it('reserva una hora libre y actualiza el historial', () => {
    const request = fillAndSubmit();
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      espacio: '3', fecha: '2030-05-10', hora: '10:00:00', id_usuario: 'id-firmado', email: 'ana@example.com',
    });
    request.flush({});
    http.expectOne(history).flush([{ fecha: '2030-05-10', hora: '10:00:00', espacio: 'Piscina' }]);
    expect(alert.calls.mostRecent().args[2]).toBe('success');
    expect(fixture.componentInstance.reservasForm.value).toEqual({ espacio: null, fecha: null, hora: null });
  });

  it('avisa si la reserva falla y conserva lo escrito', () => {
    spyOn(console, 'error');
    fillAndSubmit().flush({}, { status: 409, statusText: 'Conflict' });
    expect(alert.calls.mostRecent().args[2]).toBe('error');
    expect(fixture.componentInstance.reservasForm.value.hora).toBe('10:00:00');
  });
});
