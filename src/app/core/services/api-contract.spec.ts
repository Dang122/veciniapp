import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Observable } from 'rxjs';
import { api, signIn, signOut } from '../../testing/helpers';
import { AnunciosService } from './anuncios/anuncios.service';
import { AuthService } from './auth.service';
import { EspaciosService } from './espacios/espacios.service';
import { IncidenciasService } from './incidencias/incidencias.service';
import { ReservasService } from './reservas/reservas.service';
import { ResidenciasService } from './residencias/residencias.service';
import { UsersService } from './users/users.service';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

// Rutas y métodos acordados con backend-veciniapp: si uno cambia, debe cambiar en los dos proyectos.
describe('Contrato con la API', () => {
  const body = { dato: 1 };
  const form = new FormData();
  const get = <T>(service: new (...args: any[]) => T) => TestBed.inject(service);

  const calls: [string, string, () => Observable<unknown>, unknown?][] = [
    ['POST', '/login/', () => get(AuthService).login(body), body],

    ['GET', '/anuncios', () => get(AnunciosService).getAnunciostodos()],
    ['GET', '/anuncios/7', () => get(AnunciosService).getAnuncios()],
    ['POST', '/anuncios/nuevo-anuncio', () => get(AnunciosService).nuevoAnuncio(form), form],
    ['PUT', '/anuncios/editar-anuncio', () => get(AnunciosService).editarAnuncio(body), body],
    ['DELETE', '/anuncios/eliminar-anuncio/1', () => get(AnunciosService).eliminarAnuncio(1)],
    ['GET', '/anuncios/ver_imagen/1', () => get(AnunciosService).getFoto(1)],

    ['GET', '/reservas/obtener-espacios', () => get(EspaciosService).getEspacios()],
    ['POST', '/reservas/nuevo-espacio', () => get(EspaciosService).crearEspacio(body), body],
    ['PUT', '/reservas/editar-espacio', () => get(EspaciosService).editarEspacio(body), body],
    ['DELETE', '/reservas/eliminar-espacio/1', () => get(EspaciosService).eliminarEspacio(1)],

    ['GET', '/incidencias/', () => get(IncidenciasService).getIncidencias()],
    ['GET', '/incidencias/incidencias-usuario/id-firmado', () => get(IncidenciasService).getIncidenciasUsuario()],
    ['POST', '/incidencias/crear_incidencia', () => get(IncidenciasService).createIncidence(form), form],
    ['GET', '/incidencias/imagenes_incidencia/1', () => get(IncidenciasService).getImagenes(1)],
    ['GET', '/incidencias/ver_imagen/1', () => get(IncidenciasService).getImage(1)],
    ['DELETE', '/incidencias/delete-imagen-cita?imageId=1&id_incidencia=2&path=foto.png',
      () => get(IncidenciasService).deleteImagen(1, 2, 'foto.png')],
    ['PUT', '/incidencias/modificar_estado', () => get(IncidenciasService).modificarEstado(1, 'Pendiente'),
      { id_incidencia: 1, status: 'Pendiente' }],
    ['PUT', '/incidencias/1/descripcion', () => get(IncidenciasService).updateDescripcion(1, 'Nueva'),
      { descripcion: 'Nueva' }],
    ['DELETE', '/incidencias/delete/1', () => get(IncidenciasService).deleteIncidencia(1)],

    ['GET', '/reservas/obtener-reservas', () => get(ReservasService).getReservas()],
    ['GET', '/reservas/reservas-anteriores/id-firmado', () => get(ReservasService).getReservasAnteriores()],
    ['GET', '/reservas/horas-disponibles?fecha=2030-05-10&idEspacio=3',
      () => get(ReservasService).getHoras('2030-05-10', '3')],
    ['POST', '/reservas/guardar-reserva', () => get(ReservasService).createReserva(body), body],
    ['PUT', '/reservas/editar-reserva', () => get(ReservasService).editarReserva(body), body],
    ['DELETE', '/reservas/eliminar-reserva/1', () => get(ReservasService).eliminarReserva(1)],

    ['GET', '/reservas/obtener-residencias', () => get(UsersService).getResidencias()],
    ['POST', '/reservas/nueva-residencia', () => get(ResidenciasService).crearResidencia(body), body],
    ['PUT', '/reservas/editar-residencia', () => get(ResidenciasService).editarResidencia(body), body],
    ['DELETE', '/reservas/eliminar-residencia/1', () => get(ResidenciasService).eliminarResidencia(1)],

    ['GET', '/usuarios/', () => get(UsersService).obtenerUsuarios()],
    ['GET', '/usuarios/id-firmado', () => get(UsersService).obtenerDatosUsuario()],
    ['POST', '/usuarios/', () => get(UsersService).nuevoUsuario(body), body],
    ['PUT', '/usuarios/1', () => get(UsersService).editarUsuario(body, 1), body],
    ['PUT', '/usuarios/editar-perfil/id-firmado', () => get(UsersService).editarPerfil(form), form],
    ['PUT', '/usuarios/change-password/id-firmado', () => get(UsersService).cambiarContrasena('vieja', 'nueva'),
      { contrasenaActual: 'vieja', nuevaContrasena: 'nueva' }],
    ['DELETE', '/usuarios/1', () => get(UsersService).eliminarUsuario(1)],
    ['GET', '/usuarios/ver_imagen/1', () => get(UsersService).getFoto(1)],
  ];

  let http: HttpTestingController;

  beforeEach(() => {
    signIn();
    TestBed.configureTestingModule({ imports: [], providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => {
    http.verify();
    signOut();
  });

  for (const [method, path, call, expectedBody = null] of calls) {
    it(`${method} ${path}`, () => {
      call().subscribe();
      const { request } = http.expectOne((req) => req.urlWithParams === api(path));
      expect(request.method).toBe(method);
      expect(request.body).toEqual(expectedBody);
    });
  }
});
