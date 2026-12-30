export type Rol = 'admin' | 'user';
export type EstadoIncidencia = 'Pendiente' | 'En proceso' | 'Completada';

export interface UsuarioSesion {
  /** Id firmado: se usa tal cual en las URL. */
  id: string;
  name: string;
  email: string;
  rol: Rol;
  residencia: number;
}

export interface Usuario {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string | null;
  direccion: string | null;
  rol: Rol;
  residencia: number | null;
}

export interface Residencia {
  id: number;
  nombre: string;
  direccion: string;
}

export interface Anuncio {
  id: number;
  titulo: string;
  contenido: string;
  fecha_publicacion: string;
  path_imagen: string | null;
  residencia: number;
}

export interface Incidencia {
  id: number;
  descripcion: string;
  estado: EstadoIncidencia;
  fecha: string;
  residencia: number;
  id_vecino: number;
  id_administrador: number | null;
}

export interface Espacio {
  id: number;
  nombre: string;
  descripcion: string | null;
  residencia: number;
}

export interface Reserva {
  id: number;
  fecha: string;
  hora: string;
  id_espacio: number;
  id_vecino: number;
}

export interface ReservaVecino {
  fecha: string;
  hora: string;
  espacio: string;
}
