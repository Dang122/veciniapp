import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { api, setupComponents } from '../../../../testing/helpers';
import { EditarReservaComponent } from './editar-reserva.component';

describe('EditarReservaComponent', () => {
  let fixture: ComponentFixture<EditarReservaComponent>;
  let http: HttpTestingController;
  let close: jasmine.Spy;
  let alert: jasmine.Spy;

  beforeEach(() => {
    http = setupComponents();
    close = spyOn(TestBed.inject(NgbActiveModal), 'close');
    alert = spyOn(Swal, 'fire');
    fixture = TestBed.createComponent(EditarReservaComponent);
    fixture.componentInstance.reserva = { id: 9, id_espacio: 3, id_vecino: 5, fecha: '2030-05-10', hora: '10:00:00' };
    fixture.detectChanges();
  });

  function save() {
    fixture.componentInstance.editarReserva();
    return http.expectOne(api('/reservas/editar-reserva'));
  }

  it('envía los datos precargados y se cierra al guardar', () => {
    const request = save();
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ id: 9, espacio: 3, vecino: 5, fecha: '2030-05-10', hora: '10:00:00' });
    request.flush({});
    expect(close).toHaveBeenCalledOnceWith('success');
  });

  it('sigue abierto y avisa si la API falla', () => {
    spyOn(console, 'error');
    save().flush({}, { status: 500, statusText: 'Error' });
    expect(close).not.toHaveBeenCalled();
    expect(alert.calls.mostRecent().args[2]).toBe('error');
  });
});
