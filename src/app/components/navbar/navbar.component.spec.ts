import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { api, setupComponents, signIn, signOut, text } from '../../testing/helpers';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  let fixture: ComponentFixture<NavbarComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    signIn('admin');
    http = setupComponents();
    fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
  });
  afterEach(signOut);

  it('muestra el nombre y pide la foto del usuario', () => {
    expect(text(fixture.nativeElement)).toContain('Ana');
    expect(http.expectOne(api('/usuarios/ver_imagen/id-firmado')).request.responseType).toBe('blob');
  });

  it('cierra la sesión y vuelve al login', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture.componentInstance.logout();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('auth_user')).toBeNull();
    expect(navigate).toHaveBeenCalledOnceWith(['/auth']);
  });
});
