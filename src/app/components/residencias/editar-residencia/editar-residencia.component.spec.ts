import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { api, setupComponents } from '../../../testing/helpers';
import { EditarResidenciaComponent } from './editar-residencia.component';

describe('EditarResidenciaComponent', () => {
  let fixture: ComponentFixture<EditarResidenciaComponent>;
  let http: HttpTestingController;
  let close: jasmine.Spy;
  let alert: jasmine.Spy;

  beforeEach(() => {
    http = setupComponents();
    close = spyOn(TestBed.inject(NgbActiveModal), 'close');
    alert = spyOn(Swal, 'fire');
    fixture = TestBed.createComponent(EditarResidenciaComponent);
    fixture.componentInstance.residencia = { id: 7, nombre: 'Los Pinos', direccion: 'Calle Mayor 1' };
    fixture.detectChanges();
  });

  function save() {
    fixture.componentInstance.editarResidencia();
    return http.expectOne(api('/reservas/editar-residencia'));
  }

  it('envía los datos precargados y se cierra al guardar', () => {
    const request = save();
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ id: 7, nombre: 'Los Pinos', direccion: 'Calle Mayor 1' });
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
