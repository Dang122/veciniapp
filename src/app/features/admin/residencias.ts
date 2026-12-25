import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Residencia } from '../../core/modelos/modelos';
import { ResidenciasService } from '../../core/services/residencias/residencias.service';
import { PageHead } from '../../layout/page-head';
import { Confirm } from '../../shared/ui/confirm';
import { Forms } from '../../shared/ui/form-dialog';
import { Icon } from '../../shared/ui/icon';
import { LoadState, rows } from '../../shared/ui/load-state';
import { useResidencias } from './directorio';

@Component({
  selector: 'app-residencias-admin',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, LoadState, PageHead],
  template: `
    <app-page-head heading="Residencias">
      <button type="button" class="button button-primary" (click)="edit()"><app-icon name="plus" [size]="18" />Nueva residencia</button>
    </app-page-head>
    <app-load-state [data]="residencias" empty="Todavía no hay residencias. Crea la primera para poder añadir vecinos.">
      <table class="list max-w-4xl">
        <thead><tr><th scope="col">Nombre</th><th scope="col">Dirección</th><th scope="col"><span class="sr-only">Acciones</span></th></tr></thead>
        <tbody>
          @for (residencia of rows(residencias); track residencia.id) {
            <tr>
              <th scope="row">{{ residencia.nombre }}</th>
              <td data-label="Dirección">{{ residencia.direccion }}</td>
              <td><div class="ml-auto flex justify-end">
                <button type="button" class="icon-button" [attr.aria-label]="'Editar ' + residencia.nombre" (click)="edit(residencia)"><app-icon name="edit" /></button>
                <button type="button" class="icon-button" [attr.aria-label]="'Eliminar ' + residencia.nombre" (click)="remove(residencia)"><app-icon name="trash" /></button>
              </div></td>
            </tr>
          }
        </tbody>
      </table>
    </app-load-state>
  `,
})
export class ResidenciasAdmin {
  private service = inject(ResidenciasService);
  private forms = inject(Forms);
  private confirm = inject(Confirm);
  protected residencias = useResidencias().data;
  protected rows = rows;

  protected async edit(residencia?: Residencia) {
    const saved = await this.forms.open({
      title: residencia ? 'Editar residencia' : 'Nueva residencia',
      action: residencia ? 'Guardar cambios' : 'Crear residencia',
      success: residencia ? 'Residencia guardada.' : 'Residencia creada.',
      fields: [
        { name: 'nombre', label: 'Nombre', value: residencia?.nombre },
        { name: 'direccion', label: 'Dirección', value: residencia?.direccion },
      ],
      save: (value) =>
        residencia ? this.service.editarResidencia({ id: residencia.id, ...value }) : this.service.crearResidencia(value),
    });
    if (saved) this.residencias.reload();
  }

  protected async remove({ id, nombre }: Residencia) {
    const question = { title: `¿Eliminar ${nombre}?`, text: 'No se puede deshacer.', action: 'Eliminar residencia' };
    if (await this.confirm.run(question, this.service.eliminarResidencia(id), 'Residencia eliminada.')) this.residencias.reload();
  }
}
