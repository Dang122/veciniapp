import { HttpTestingController } from '@angular/common/http/testing';
import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Toast } from '../../shared/ui/toast';
import { api, clickButton, dialog, fillDialog, settle, setupComponents, signIn, signOut, submitDialog, tableText, text } from '../../testing/helpers';
import { AnunciosAdmin } from './anuncios';
import { InicioAdmin } from './inicio';
import { ReservasAdmin } from './reservas';
import { ResidenciasAdmin } from './residencias';
import { UsuariosAdmin } from './usuarios';

const data: Record<string, unknown[]> = {
  '/reservas/obtener-residencias': [{ id: 7, nombre: 'Los Pinos', direccion: 'Calle Mayor 1' }],
  '/usuarios/': [{ id: 5, nombre: 'Luis', apellidos: 'Gil', email: 'luis@example.com', telefono: '600', rol: 'user', residencia: 7 }],
  '/reservas/obtener-espacios': [{ id: 3, nombre: 'Piscina', descripcion: 'Exterior', residencia: 7 }],
  '/reservas/obtener-reservas': [
    { id: 9, id_espacio: 3, id_vecino: 5, fecha: '2090-05-10', hora: '10:00:00' },
    { id: 8, id_espacio: 3, id_vecino: 5, fecha: '2020-05-10', hora: '11:00:00' },
  ],
  '/anuncios': [{ id: 4, titulo: 'Corte de agua', contenido: 'El martes', residencia: 7, fecha_publicacion: '2026-01-02T10:00:00Z', path_imagen: null }],
  '/incidencias/': [
    { id: 1, descripcion: 'Farola rota', estado: 'Pendiente', fecha: '2026-01-02', residencia: 7, id_vecino: 5 },
    { id: 2, descripcion: 'Gotera', estado: 'Completada', fecha: '2026-01-02', residencia: 7, id_vecino: 5 },
  ],
};

describe('Gestión del administrador', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<unknown>;
  let page: HTMLElement;

  beforeEach(() => {
    signIn('admin');
    http = setupComponents();
  });
  afterEach(() => {
    if (dialog()) clickButton(dialog(), 'Cancelar');
    signOut();
  });

  /** Responde a las listas pendientes. */
  async function load() {
    for (const [path, list] of Object.entries(data)) {
      http.match((request) => request.method === 'GET' && request.url === api(path)).forEach((request) => request.flush(list));
    }
    await settle(fixture);
  }
  async function open(component: Type<unknown>) {
    fixture = TestBed.createComponent(component);
    page = fixture.nativeElement;
    fixture.detectChanges();
    await load();
  }
  async function click(name: string, root = page) {
    clickButton(root, name);
    await settle(fixture);
  }
  /** Envía el formulario y devuelve la petición. */
  function save(path: string) {
    submitDialog();
    return http.expectOne(api(path));
  }
  const reloaded = (path: string) => http.expectOne((request) => request.method === 'GET' && request.url === api(path));
  const messages = () => TestBed.inject(Toast).messages();

  it('inicio: muestra lo que queda por resolver y lo próximo', async () => {
    await open(InicioAdmin);
    expect(text(page)).toContain('Farola rota');
    expect(text(page)).not.toContain('Gotera');
    expect(text(page)).toContain('Piscina');
    expect(text(page)).toContain('10:00. Luis Gil');
    expect(text(page)).not.toContain('11:00');
  });

  it('residencias: crea y recarga la lista', async () => {
    await open(ResidenciasAdmin);
    expect(tableText(page)).toContain('Los Pinos Calle Mayor 1');
    await click('Nueva residencia');
    const nueva = { nombre: 'El Olmo', direccion: 'Calle Sol 2' };
    fillDialog(nueva);
    const request = save('/reservas/nueva-residencia');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(nueva);
    request.flush({});
    await settle(fixture);
    expect(dialog()).toBeNull();
    reloaded('/reservas/obtener-residencias');
  });

  it('residencias: no envía un formulario incompleto', async () => {
    await open(ResidenciasAdmin);
    await click('Nueva residencia');
    submitDialog();
    await settle(fixture);
    http.expectNone(api('/reservas/nueva-residencia'));
    expect(text(dialog())).toContain('Rellena este campo');
  });

  it('residencias: edita con los datos precargados y sigue abierto si la API falla', async () => {
    await open(ResidenciasAdmin);
    await click('Editar Los Pinos');
    const request = save('/reservas/editar-residencia');
    expect(request.request.body).toEqual({ id: 7, nombre: 'Los Pinos', direccion: 'Calle Mayor 1' });
    request.flush({}, { status: 500, statusText: 'Error' });
    await settle(fixture);
    expect(text(dialog())).toContain('No se ha podido guardar');
  });

  it('residencias: explica por qué no se puede eliminar', async () => {
    await open(ResidenciasAdmin);
    await click('Eliminar Los Pinos');
    await click('Eliminar residencia', dialog());
    const message = 'No se puede eliminar porque tiene datos asociados';
    http.expectOne(api('/reservas/eliminar-residencia/7')).flush({ message }, { status: 409, statusText: 'Conflict' });
    await settle(fixture);
    expect(messages()[0]).toEqual(jasmine.objectContaining({ kind: 'error', text: message }));
  });

  it('reservas: separa próximas y pasadas, con su espacio y su vecino', async () => {
    await open(ReservasAdmin);
    const table = () => tableText(page);
    expect(table()).toMatch(/Piscina Luis Gil .*2090 10:00/);
    expect(table()).not.toContain('2020');
    await click('Pasadas');
    expect(table()).toContain('2020');
  });

  it('reservas: edita con los datos precargados', async () => {
    await open(ReservasAdmin);
    await click('Editar reserva');
    const request = save('/reservas/editar-reserva');
    expect(request.request.body).toEqual({ id: 9, espacio: 3, vecino: 5, fecha: '2090-05-10', hora: '10:00:00' });
    request.flush({});
    await settle(fixture);
    reloaded('/reservas/obtener-reservas');
  });

  it('reservas: elimina solo tras confirmarlo', async () => {
    await open(ReservasAdmin);
    await click('Eliminar reserva');
    await click('Cancelar', dialog());
    http.expectNone(api('/reservas/eliminar-reserva/9'));
    await click('Eliminar reserva');
    await click('Eliminar reserva', dialog());
    const request = http.expectOne(api('/reservas/eliminar-reserva/9'));
    expect(request.request.method).toBe('DELETE');
    request.flush({});
    await settle(fixture);
    reloaded('/reservas/obtener-reservas');
  });

  it('espacios: edita con los datos precargados y crea otros', async () => {
    await open(ReservasAdmin);
    await click('Editar Piscina');
    const request = save('/reservas/editar-espacio');
    expect(request.request.body).toEqual({ id: 3, nombre: 'Piscina', descripcion: 'Exterior', residencia: 7 });
    request.flush({});
    await settle(fixture);
    await load();
    await click('Nuevo espacio');
    fillDialog({ nombre: 'Salón', descripcion: 'Planta baja', residencia: 'Los Pinos' });
    expect(save('/reservas/nuevo-espacio').request.body).toEqual({ nombre: 'Salón', descripcion: 'Planta baja', residencia: 7 });
  });

  it('usuarios: exige una contraseña con la que se pueda entrar', async () => {
    await open(UsuariosAdmin);
    await click('Nuevo usuario');
    fillDialog({ nombre: 'Eva', apellidos: 'Sanz', email: 'eva@example.com', telefono: '611', rol: 'Vecino', residencia: 'Los Pinos', clave: '123' });
    submitDialog();
    await settle(fixture);
    http.expectNone(api('/usuarios/'));
    expect(text(dialog())).toContain('Usa al menos 6 caracteres');

    fillDialog({ clave: 'secreto1' });
    const body = save('/usuarios/').request.body as FormData;
    expect(Object.fromEntries(body as any)).toEqual({
      nombre: 'Eva', apellidos: 'Sanz', email: 'eva@example.com', telefono: '611', rol: 'user', residencia: '7', clave: 'secreto1',
    });
  });

  it('usuarios: edita sin cambiar la contraseña', async () => {
    await open(UsuariosAdmin);
    expect(tableText(page)).toContain('Luis Gil luis@example.com 600 Los Pinos Vecino');
    await click('Editar a Luis Gil');
    const request = save('/usuarios/5');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      nombre: 'Luis', apellidos: 'Gil', email: 'luis@example.com', telefono: '600', rol: 'user', residencia: 7, clave: '',
    });
  });

  it('anuncios: publica sin imagen y edita', async () => {
    await open(AnunciosAdmin);
    expect(text(page)).toContain('Corte de agua');
    await click('Nuevo anuncio');
    fillDialog({ titulo: 'Junta', contenido: 'El lunes', residencia: 'Los Pinos' });
    const request = save('/anuncios/nuevo-anuncio');
    const body = request.request.body as FormData;
    expect(body.get('titulo')).toBe('Junta');
    expect(body.get('residencia')).toBe('7');
    expect(body.has('file')).toBeFalse();
    request.flush({});
    await settle(fixture);
    await load();
    await click('Editar Corte de agua');
    expect(save('/anuncios/editar-anuncio').request.body).toEqual({ id: 4, titulo: 'Corte de agua', contenido: 'El martes', residencia: 7 });
  });
});
