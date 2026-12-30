import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { api, settle, setupComponents, signIn, signOut, text } from '../../testing/helpers';
import { InicioVecino } from './inicio';

describe('InicioVecino', () => {
  let fixture: ComponentFixture<InicioVecino>;
  let http: HttpTestingController;
  let page: HTMLElement;

  beforeEach(() => {
    signIn();
    http = setupComponents();
    fixture = TestBed.createComponent(InicioVecino);
    page = fixture.nativeElement;
    fixture.detectChanges();
  });
  afterEach(signOut);

  it('saluda, muestra lo que sigue abierto y los anuncios del más reciente al más antiguo', async () => {
    http.expectOne(api('/reservas/obtener-residencias')).flush([{ id: 7, nombre: 'Los Olivos', direccion: '' }]);
    http.expectOne(api('/incidencias/incidencias-usuario/id-firmado')).flush([
      { id: 1, descripcion: 'Farola rota', estado: 'En proceso', fecha: '2026-01-02' },
      { id: 2, descripcion: 'Puerta arreglada', estado: 'Completada', fecha: '2026-01-02' },
    ]);
    http.expectOne(api('/anuncios/7')).flush([
      { id: 1, titulo: 'Antiguo', contenido: '', fecha_publicacion: '2026-01-02T10:00:00Z', path_imagen: 'a.png' },
      { id: 2, titulo: 'Reciente', contenido: '', fecha_publicacion: '2026-03-02T10:00:00Z', path_imagen: null },
    ]);
    await settle(fixture);

    expect(text(page)).toMatch(/Hola, Ana.*Los Olivos/);
    expect(text(page)).toContain('Farola rota');
    expect(text(page)).not.toContain('Puerta arreglada');
    expect(text(page)).toMatch(/Reciente.*Antiguo/);
    expect(http.expectOne(api('/anuncios/ver_imagen/1')).request.responseType).toBe('blob');
    http.expectNone(api('/anuncios/ver_imagen/2'));
  });

  it('muestra las dos incidencias abiertas más recientes, vengan en el orden que vengan', async () => {
    http.expectOne(api('/incidencias/incidencias-usuario/id-firmado')).flush([
      { id: 3, descripcion: 'Tercera', estado: 'Pendiente', fecha: '2026-01-04' },
      { id: 1, descripcion: 'Primera', estado: 'Pendiente', fecha: '2026-01-02' },
      { id: 2, descripcion: 'Segunda', estado: 'En proceso', fecha: '2026-01-03' },
    ]);
    await settle(fixture);
    expect(text(page)).toMatch(/Tercera.*Segunda/);
    expect(text(page)).not.toContain('Primera');
  });

  it('si fallan los anuncios permite reintentar', async () => {
    http.expectOne(api('/anuncios/7')).flush({}, { status: 500, statusText: 'Error' });
    await settle(fixture);
    expect(text(page.querySelector('[role=alert]')!)).toContain('No se ha podido cargar');
    page.querySelector<HTMLButtonElement>('[role=alert] button')!.click();
    await settle(fixture);
    http.expectOne(api('/anuncios/7')).flush([]);
    await settle(fixture);
    expect(text(page)).toContain('Todavía no hay anuncios');
  });
});
