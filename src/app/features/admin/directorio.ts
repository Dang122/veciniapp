import { computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Residencia, Usuario } from '../../core/modelos/modelos';
import { UsersService } from '../../core/services/users/users.service';
import { rows } from '../../shared/ui/load-state';

/** Residencias, con su nombre a partir del id. Mientras cargan, el nombre es «—». */
export function useResidencias() {
  const users = inject(UsersService);
  const data = rxResource<Residencia[], unknown>({ stream: () => users.getResidencias(), defaultValue: [] });
  const names = computed(() => new Map(rows(data).map(({ id, nombre }) => [id, nombre])));
  return {
    data,
    name: (id: number | null) => names().get(id!) ?? '—',
    options: () => rows(data).map(({ id, nombre }) => ({ value: id, label: nombre })),
  };
}

/** Usuarios, con su nombre completo a partir del id. */
export function useUsuarios() {
  const users = inject(UsersService);
  const data = rxResource<Usuario[], unknown>({ stream: () => users.obtenerUsuarios(), defaultValue: [] });
  const names = computed(() => new Map(rows(data).map(({ id, nombre, apellidos }) => [id, `${nombre} ${apellidos}`])));
  return {
    data,
    name: (id: number | null) => names().get(id!) ?? '—',
    options: () => [...names()].map(([value, label]) => ({ value, label })),
  };
}
