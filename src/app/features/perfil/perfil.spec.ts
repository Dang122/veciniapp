import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Session } from '../../core/session';
import { Toast } from '../../shared/ui/toast';
import { api, setupComponents, signIn, signOut, text } from '../../testing/helpers';
import { Perfil } from './perfil';

describe('Perfil', () => {
  let fixture: ComponentFixture<Perfil>;
  let http: HttpTestingController;
  let page: HTMLElement;
  const user = { nombre: 'Ana', apellidos: 'Ruiz', email: 'ana@example.com', telefono: null, direccion: 'Calle 1' };

  beforeEach(() => {
    signIn();
    http = setupComponents();
    fixture = TestBed.createComponent(Perfil);
    page = fixture.nativeElement;
    http.expectOne(api('/usuarios/id-firmado')).flush(user);
    fixture.detectChanges();
  });
  afterEach(signOut);

  const messages = () => TestBed.inject(Toast).messages();
  const send = (index: number) => {
    page.querySelectorAll('form')[index].dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };
  function type(id: string, value: string) {
    const field = page.querySelector<HTMLInputElement>('#' + id)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  }

  it('guarda los datos y no escribe «null» en los vacíos', () => {
    type('nombre', 'Eva');
    send(0);
    const request = http.expectOne(api('/usuarios/editar-perfil/id-firmado'));
    const body = request.request.body as FormData;
    expect(request.request.method).toBe('PUT');
    expect(body.get('nombre')).toBe('Eva');
    expect(body.get('telefono')).toBe('');
    expect(body.has('foto')).toBeFalse();
    expect(TestBed.inject(Session).user()?.name).toBe('Ana');
    request.flush({});
    expect(messages()[0].kind).toBe('success');
    expect(TestBed.inject(Session).user()?.name).toBe('Eva');
  });

  it('no cambia la contraseña si no coinciden', () => {
    type('actual', 'antigua1');
    type('nueva', 'nueva123');
    type('repetida', 'otra1234');
    send(1);
    http.expectNone(api('/usuarios/change-password/id-firmado'));
    expect(text(page.querySelector('#repetida-error:not([hidden])')!)).toContain('no coinciden');
  });

  it('cambia la contraseña y explica si la actual es incorrecta', () => {
    type('actual', 'antigua1');
    type('nueva', 'nueva123');
    type('repetida', 'nueva123');
    send(1);
    const request = http.expectOne(api('/usuarios/change-password/id-firmado'));
    expect(request.request.body).toEqual({ contrasenaActual: 'antigua1', nuevaContrasena: 'nueva123' });
    request.flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(messages()[0].text).toBe('La contraseña actual no es correcta.');
  });
});
