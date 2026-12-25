import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Anuncio } from '../../core/modelos/modelos';
import { AnunciosService } from '../../core/services/anuncios/anuncios.service';
import { Session } from '../../core/session';
import { PageHead } from '../../layout/page-head';
import { Confirm } from '../../shared/ui/confirm';
import { Forms, toFormData } from '../../shared/ui/form-dialog';
import { Icon } from '../../shared/ui/icon';
import { LoadState, rows } from '../../shared/ui/load-state';
import { SearchField, matches } from '../../shared/ui/search-field';
import { useResidencias } from './directorio';

@Component({
  selector: 'app-anuncios-admin',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, Icon, LoadState, PageHead, SearchField],
  template: `
    <app-page-head heading="Anuncios">
      <button type="button" class="button button-primary" (click)="edit()"><app-icon name="plus" [size]="18" />Nuevo anuncio</button>
    </app-page-head>
    <app-search-field label="Buscar anuncio" class="mb-4" [(value)]="term" />
    <app-load-state [data]="anuncios" empty="Todavía no hay anuncios. Publica el primero para que lo vean los vecinos.">
      <table class="list">
        <thead><tr><th scope="col" class="md:w-1/2">Anuncio</th><th scope="col">Residencia</th><th scope="col">Publicado</th>
          <th scope="col"><span class="sr-only">Acciones</span></th></tr></thead>
        <tbody>
          @for (anuncio of visible(); track anuncio.id) {
            <tr>
              <th scope="row"><div>{{ anuncio.titulo }}<p class="line-clamp-2 font-normal text-muted">{{ anuncio.contenido }}</p></div></th>
              <td data-label="Residencia">{{ residencias.name(anuncio.residencia) }}</td>
              <td data-label="Publicado" class="whitespace-nowrap tabular-nums">{{ anuncio.fecha_publicacion | date: 'd MMM y' }}</td>
              <td><div class="ml-auto flex justify-end">
                <button type="button" class="icon-button" [attr.aria-label]="'Editar ' + anuncio.titulo" (click)="edit(anuncio)"><app-icon name="edit" /></button>
                <button type="button" class="icon-button" [attr.aria-label]="'Eliminar ' + anuncio.titulo" (click)="remove(anuncio)"><app-icon name="trash" /></button>
              </div></td>
            </tr>
          }
        </tbody>
      </table>
      @if (!visible().length) { <p class="py-6 text-muted">Ningún anuncio coincide con «{{ term() }}».</p> }
    </app-load-state>
  `,
})
export class AnunciosAdmin {
  private service = inject(AnunciosService);
  private session = inject(Session);
  private forms = inject(Forms);
  private confirm = inject(Confirm);
  protected anuncios = rxResource<Anuncio[], unknown>({ stream: () => this.service.getAnunciostodos(), defaultValue: [] });
  protected residencias = useResidencias();
  protected term = signal('');
  protected visible = computed(() =>
    rows(this.anuncios)
      .filter((a) => matches(this.term(), a.titulo, a.contenido, this.residencias.name(a.residencia)))
      .sort((a, b) => b.fecha_publicacion.localeCompare(a.fecha_publicacion)),
  );

  protected async edit(anuncio?: Anuncio) {
    const saved = await this.forms.open({
      title: anuncio ? 'Editar anuncio' : 'Nuevo anuncio',
      action: anuncio ? 'Guardar cambios' : 'Publicar anuncio',
      success: anuncio ? 'Anuncio guardado.' : 'Anuncio publicado.',
      fields: [
        { name: 'titulo', label: 'Título', value: anuncio?.titulo },
        { name: 'contenido', label: 'Contenido', type: 'textarea', value: anuncio?.contenido },
        { name: 'residencia', label: 'Residencia', type: 'select', value: anuncio?.residencia, options: this.residencias.options() },
      ],
      files: anuncio ? undefined : { label: 'Añadir imagen' },
      save: (value, [imagen]) => {
        if (anuncio) return this.service.editarAnuncio({ id: anuncio.id, ...value });
        const body = toFormData({ ...value, id_admin: this.session.user()?.id });
        if (imagen) body.append('file', imagen, imagen.name);
        return this.service.nuevoAnuncio(body);
      },
    });
    if (saved) this.anuncios.reload();
  }

  protected async remove({ id, titulo }: Anuncio) {
    const question = { title: '¿Eliminar este anuncio?', text: `Los vecinos dejarán de ver «${titulo}». No se puede deshacer.`, action: 'Eliminar anuncio' };
    if (await this.confirm.run(question, this.service.eliminarAnuncio(id), 'Anuncio eliminado.')) this.anuncios.reload();
  }
}
