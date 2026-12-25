import { HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { api, signIn, signOut } from '../../testing/helpers';
import { AuthInterceptor } from './auth.interceptor';

describe('AuthInterceptor', () => {
  let http: HttpTestingController;
  let client: HttpClient;
  let navigate: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({
    imports: [],
    providers: [{ provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }, provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
});
    http = TestBed.inject(HttpTestingController);
    client = TestBed.inject(HttpClient);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    signIn();
  });
  afterEach(() => {
    http.verify();
    signOut();
  });

  const fail = (url: string, status: number) => {
    const error = jasmine.createSpy('error');
    client.get(url).subscribe({ error });
    http.expectOne(url).flush({}, { status, statusText: 'Error' });
    expect(error).toHaveBeenCalledTimes(1);
  };

  it('envía el token a la API', () => {
    client.get(api('/anuncios')).subscribe();
    const request = http.expectOne(api('/anuncios'));
    expect(request.request.headers.get('Authorization')).toBe('Bearer token-de-prueba');
    request.flush([]);
  });

  it('no envía el token a otros dominios', () => {
    client.get('https://example.com/datos').subscribe();
    const request = http.expectOne('https://example.com/datos');
    expect(request.request.headers.has('Authorization')).toBeFalse();
    request.flush([]);
  });

  it('cierra la sesión cuando la API responde 401', () => {
    fail(api('/anuncios'), 401);
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('auth_user')).toBeNull();
    expect(navigate).toHaveBeenCalledOnceWith(['/auth']);
  });

  it('mantiene la sesión si falla la contraseña actual o hay otro error', () => {
    fail(api('/usuarios/change-password/id-firmado'), 401);
    fail(api('/anuncios'), 500);
    expect(localStorage.getItem('token')).toBe('token-de-prueba');
    expect(navigate).not.toHaveBeenCalled();
  });
});
