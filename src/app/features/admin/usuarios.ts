import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Usuario } from '../../core/modelos/modelos';
import { UsersService } from '../../core/services/users/users.service';
import { PageHead } from '../../layout/page-head';
import { Confirm } from '../../shared/ui/confirm';
import { Forms, toFormData } from '../../shared/ui/form-dialog';
import { Icon } from '../../shared/ui/icon';
import { LoadState, rows } from '../../shared/ui/load-state';
import { SearchField, matches } from '../../shared/ui/search-field';
import { useResidencias, useUsuarios } from './directorio';

@Component({
  selector: 'app-usuarios-admin',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, LoadState, PageHead, SearchField],
  template: `
    <app-page-head heading="Usuarios">
      <button type="button" class="button button-primary" (click)="edit()"><app-icon name="plus" [size]="18" />Nuevo usuario</button>
    </app-page-head>
    <app-search-field label="Buscar usuario" class="mb-4" [(value)]="term" />
    <app-load-state [data]="usuarios" empty="Todavía no hay usuarios.">
      <table class="list">
        <thead><tr><th scope="col">Nombre</th><th scope="col">Email</th><th scope="col">Teléfono</th><th scope="col">Residencia</th><th scope="col">Rol</th>
          <th scope="col"><span class="sr-only">Acciones</span></th></tr></thead>
        <tbody>
          @for (usuario of visible(); track usuario.id) {
            <tr>
              <th scope="row">{{ usuario.nombre }} {{ usuario.apellidos }}</th>
              <td data-label="Email" class="wrap-anywhere">{{ usuario.email }}</td>
              <td data-label="Teléfono" class="tabular-nums">{{ usuario.telefono || '—' }}</td>
              <td data-label="Residencia">{{ residencias.name(usuario.residencia) }}</td>
              <td data-label="Rol">{{ usuario.rol === 'admin' ? 'Administrador' : 'Vecino' }}</td>
              <td><div class="ml-auto flex justify-end">
                <button type="button" class="icon-button" [attr.aria-label]="'Editar a ' + usuario.nombre + ' ' + usuario.apellidos" (click)="edit(usuario)"><app-icon name="edit" /></button>
                <button type="button" class="icon-button" [attr.aria-label]="'Eliminar a ' + usuario.nombre + ' ' + usuario.apellidos" (click)="remove(usuario)"><app-icon name="trash" /></button>
              </div></td>
            </tr>
          }
        </tbody>
      </table>
      @if (!visible().length) { <p class="py-6 text-muted">Ningún usuario coincide con «{{ term() }}».</p> }
    </app-load-state>
  `,
})
export class UsuariosAdmin {
  private service = inject(UsersService);
  private forms = inject(Forms);
  private confirm = inject(Confirm);
  protected usuarios = useUsuarios().data;
  protected residencias = useResidencias();
  protected term = signal('');
  protected visible = computed(() =>
    rows(this.usuarios).filter((u) => matches(this.term(), u.nombre, u.apellidos, u.email, this.residencias.name(u.residencia))),
  );

  protected async edit(usuario?: Usuario) {
    const saved = await this.forms.open({
      title: usuario ? 'Editar usuario' : 'Nuevo usuario',
      action: usuario ? 'Guardar cambios' : 'Crear usuario',
      success: usuario ? 'Usuario guardado.' : 'Usuario creado.',
      fields: [
        { name: 'nombre', label: 'Nombre', value: usuario?.nombre },
        { name: 'apellidos', label: 'Apellidos', value: usuario?.apellidos },
        { name: 'email', label: 'Email', type: 'email', value: usuario?.email },
        { name: 'telefono', label: 'Teléfono', type: 'tel', value: usuario?.telefono },
        {
          name: 'rol', label: 'Rol', type: 'select', value: usuario?.rol,
          options: [{ value: 'user', label: 'Vecino' }, { value: 'admin', label: 'Administrador' }],
        },
        { name: 'residencia', label: 'Residencia', type: 'select', value: usuario?.residencia, options: this.residencias.options() },
        {
          name: 'clave', label: 'Contraseña', type: 'password', minLength: 6, optional: !!usuario,
          hint: usuario ? 'Déjala vacía para no cambiarla.' : 'Al menos 6 caracteres. Se la enviaremos por email.',
        },
      ],
      files: usuario ? undefined : { label: 'Añadir foto' },
      save: (value, [foto]) => {
        if (usuario) return this.service.editarUsuario(value, usuario.id);
        const body = toFormData(value);
        if (foto) body.append('profileImage', foto, foto.name);
        return this.service.nuevoUsuario(body);
      },
    });
    if (saved) this.usuarios.reload();
  }

  protected async remove({ id, nombre, apellidos }: Usuario) {
    const question = { title: `¿Eliminar a ${nombre} ${apellidos}?`, text: 'Perderá el acceso. No se puede deshacer.', action: 'Eliminar usuario' };
    if (await this.confirm.run(question, this.service.eliminarUsuario(id), 'Usuario eliminado.')) this.usuarios.reload();
  }
}
