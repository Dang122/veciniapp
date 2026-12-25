import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthModule } from '../auth.module';
import { api, signOut, text } from '../../testing/helpers';
import { LoginComponent } from './login.component';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let http: HttpTestingController;
  let navigate: jasmine.Spy;

  beforeEach(() => {
    signOut();
    TestBed.configureTestingModule({ imports: [AuthModule, RouterTestingModule], providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    signOut();
  });

  function fill(email: string, password: string) {
    for (const [selector, value] of [['input[type=email]', email], ['input[type=password]', password]]) {
      const input = fixture.nativeElement.querySelector(selector) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    fixture.detectChanges();
  }

  const submit = () => fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));

  function respond(rol: string) {
    http.expectOne(api('/login/')).flush({
      token: 'abc',
      datos: { id: 'id-firmado', name: 'Ana', email: 'ana@example.com', rol, residencia: 7 },
    });
  }

  it('no envía un formulario inválido', () => {
    fill('no-es-un-email', '123');
    expect(fixture.nativeElement.querySelector('button[type=submit]').disabled).toBeTrue();
    submit();
    http.expectNone(api('/login/'));
  });

  it('guarda la sesión y lleva al vecino a su inicio', () => {
    fill('ana@example.com', 'secreto1');
    submit();
    respond('user');
    expect(localStorage.getItem('token')).toBe('abc');
    expect(JSON.parse(localStorage.getItem('auth_user')!)).toEqual({
      token: 'abc', id: 'id-firmado', name: 'Ana', email: 'ana@example.com', rol: 'user', residencia: 7,
    });
    expect(navigate).toHaveBeenCalledOnceWith(['components/dashboard-user']);
  });

  it('lleva al administrador a su inicio', () => {
    fill('ana@example.com', 'secreto1');
    submit();
    respond('admin');
    expect(navigate).toHaveBeenCalledOnceWith(['components/dashboard']);
  });

  it('avisa si las credenciales son incorrectas y no guarda sesión', () => {
    spyOn(console, 'error');
    fill('ana@example.com', 'incorrecta');
    submit();
    http.expectOne(api('/login/')).flush({}, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();
    expect(text(fixture.nativeElement)).toContain('Credenciales inválidas');
    expect(localStorage.getItem('token')).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('no escribe la contraseña en la consola', () => {
    const log = spyOn(console, 'log');
    fill('ana@example.com', 'secreto1');
    submit();
    respond('user');
    expect(JSON.stringify(log.calls.allArgs())).not.toContain('secreto1');
  });
});
