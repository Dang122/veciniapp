import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2';
import { api, setupComponents, signIn, signOut, text } from '../../../testing/helpers';
import { IncidenciaUserComponent } from './incidencia-user.component';

describe('IncidenciaUserComponent', () => {
  let fixture: ComponentFixture<IncidenciaUserComponent>;
  let http: HttpTestingController;
  let alert: jasmine.Spy;
  const list = api('/incidencias/incidencias-usuario/id-firmado');

  beforeEach(() => {
    signIn();
    http = setupComponents();
    alert = spyOn(Swal, 'fire').and.resolveTo({ isConfirmed: true } as any);
    fixture = TestBed.createComponent(IncidenciaUserComponent);
    fixture.detectChanges();
    http.expectOne(list).flush([{ id: 1, descripcion: 'Farola rota', estado: 'Pendiente', fecha: '2026-01-02' }]);
    fixture.detectChanges();
  });
  afterEach(signOut);

  const submit = () => fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));

  it('muestra las incidencias del vecino', () => {
    expect(text(fixture.nativeElement)).toContain('Farola rota');
  });

  it('no envía una incidencia sin descripción', () => {
    submit();
    http.expectNone(api('/incidencias/crear_incidencia'));
  });

  it('crea una incidencia con sus imágenes y recarga la lista', () => {
    const photo = new File(['x'], 'foto.png', { type: 'image/png' });
    fixture.componentInstance.onSelect({ addedFiles: [photo] });
    const description = fixture.nativeElement.querySelector('#description') as HTMLTextAreaElement;
    description.value = 'Gotera';
    description.dispatchEvent(new Event('input'));
    submit();

    const request = http.expectOne(api('/incidencias/crear_incidencia'));
    const body = request.request.body as FormData;
    expect(request.request.method).toBe('POST');
    expect(body.get('description')).toBe('Gotera');
    expect(body.get('userId')).toBe('id-firmado');
    expect(body.get('idResidencia')).toBe('7');
    expect(body.get('status')).toBe('Pendiente');
    expect((body.get('files') as File).name).toBe('foto.png');

    request.flush({});
    http.expectOne(list).flush([]);
    expect(alert.calls.mostRecent().args[0].icon).toBe('success');
    expect(fixture.componentInstance.files).toEqual([]);
  });

  it('elimina una incidencia y la quita de la lista', () => {
    fixture.nativeElement.querySelector('tbody button').click();
    const request = http.expectOne(api('/incidencias/delete/1'));
    expect(request.request.method).toBe('DELETE');
    request.flush({ message: 'Eliminada' });
    fixture.detectChanges();
    expect(text(fixture.nativeElement)).not.toContain('Farola rota');
  });
});
