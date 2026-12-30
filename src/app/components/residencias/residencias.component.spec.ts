import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2';
import { api, setupComponents, signIn, signOut, text } from '../../testing/helpers';
import { ResidenciasComponent } from './residencias.component';

describe('ResidenciasComponent', () => {
  let fixture: ComponentFixture<ResidenciasComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    signIn('admin');
    http = setupComponents();
    spyOn(Swal, 'fire');
    fixture = TestBed.createComponent(ResidenciasComponent);
    fixture.detectChanges();
    http.expectOne(api('/reservas/obtener-residencias')).flush([{ id: 7, nombre: 'Los Pinos', direccion: 'Calle Mayor 1' }]);
    fixture.detectChanges();
  });
  afterEach(signOut);

  it('muestra las residencias', () => {
    expect(text(fixture.nativeElement)).toContain('Los Pinos');
  });

  it('crea una residencia y recarga la lista', () => {
    const nueva = { nombre: 'El Olmo', direccion: 'Calle Sol 2' };
    fixture.componentInstance.residenciaForm.setValue(nueva);
    fixture.componentInstance.crearResidencia();
    const request = http.expectOne(api('/reservas/nueva-residencia'));
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(nueva);
    request.flush({});
    http.expectOne(api('/reservas/obtener-residencias')).flush([]);
    expect(fixture.componentInstance.residencias).toEqual([]);
  });
});
