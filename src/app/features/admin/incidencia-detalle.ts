import { DIALOG_DATA, Dialog, DialogRef } from '@angular/cdk/dialog';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, input, output, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { EstadoIncidencia, Incidencia } from '../../core/modelos/modelos';
import { IncidenciasService } from '../../core/services/incidencias/incidencias.service';
import { Confirm } from '../../shared/ui/confirm';
import { Forms } from '../../shared/ui/form-dialog';
import { Icon } from '../../shared/ui/icon';
import { rows } from '../../shared/ui/load-state';
import { Photo } from '../../shared/ui/photo';
import { Toast } from '../../shared/ui/toast';

interface Foto {
  id: number;
  path: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, Photo],
  template: `
    <div class="relative bg-ink">
      <app-photo [source]="source" alt="Foto de la incidencia" class="h-[85dvh] bg-ink! [&_img]:object-contain!" />
      <button type="button" class="icon-button absolute top-3 right-3 bg-white" aria-label="Cerrar foto" (click)="ref.close()"><app-icon name="close" /></button>
    </div>
  `,
})
class FotoAmpliada {
  protected source = inject<Observable<Blob>>(DIALOG_DATA);
  protected ref = inject(DialogRef);
}

@Component({
  selector: 'app-incidencia-detalle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, Icon, Photo],
  host: { role: 'region', 'aria-label': 'Detalle de la incidencia', tabindex: '-1', class: 'block outline-none' },
  template: `
    <div class="space-y-4.5 rounded-b-lg border border-t-10 border-line border-t-ink p-5">
      <div class="flex items-start justify-between gap-3">
        <h2 class="pt-2 text-[22px] leading-tight whitespace-pre-line wrap-anywhere">{{ incidencia().descripcion }}</h2>
        <button type="button" class="icon-button bg-pale" aria-label="Cerrar detalle" (click)="closed.emit()"><app-icon name="close" /></button>
      </div>
      <div role="group" aria-label="Estado" class="grid grid-cols-3 gap-1.5">
        @for (item of estados; track item.estado) {
          <button type="button" class="min-h-11 rounded-lg border-[1.5px] text-[15px] font-semibold disabled:opacity-60" [disabled]="saving()"
            [attr.aria-pressed]="item.estado === incidencia().estado" (click)="setEstado(item.estado)"
            [class]="item.estado === incidencia().estado ? item.active : 'border-line hover:border-edge'">{{ item.estado }}</button>
        }
      </div>
      @if (fotos.error()) {
        <p role="alert" class="text-danger">No se han podido cargar las fotos.
          <button type="button" class="min-h-11 font-semibold underline" (click)="fotos.reload()">Reintentar</button></p>
      }
      @for (foto of imagenes(); track foto.id) {
        <div class="relative">
          <button type="button" class="block w-full" aria-label="Ampliar foto" (click)="enlarge(foto.source)">
            <app-photo [source]="foto.source" alt="Foto de la incidencia" class="aspect-video w-full rounded-md" />
          </button>
          <button type="button" class="icon-button absolute top-2 right-2 bg-white" aria-label="Eliminar foto" (click)="removeFoto(foto)"><app-icon name="trash" /></button>
        </div>
      }
      <dl class="divide-y divide-line border-y border-line [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&>div]:py-2.5 [&_dd]:text-right [&_dd]:font-medium [&_dt]:text-muted">
        <div><dt>Vecino</dt><dd>{{ vecino() }}</dd></div>
        <div><dt>Residencia</dt><dd>{{ residencia() }}</dd></div>
        <div><dt>Fecha</dt><dd>{{ incidencia().fecha | date: "d 'de' MMMM 'de' y" }}</dd></div>
      </dl>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" class="button button-quiet px-3" (click)="edit()">Editar</button>
        <button type="button" class="button button-danger px-3" (click)="remove()">Eliminar</button>
      </div>
    </div>
  `,
})
export class IncidenciaDetalle {
  private service = inject(IncidenciasService);
  private dialog = inject(Dialog);
  private forms = inject(Forms);
  private confirm = inject(Confirm);
  private toast = inject(Toast);

  readonly incidencia = input.required<Incidencia>();
  readonly vecino = input.required<string>();
  readonly residencia = input.required<string>();
  readonly changed = output<Incidencia>();
  readonly removed = output<void>();
  readonly closed = output<void>();

  protected saving = signal(false);
  protected estados: { estado: EstadoIncidencia; active: string }[] = [
    { estado: 'Pendiente', active: 'border-[#7a4300] bg-[#ffe8c2] text-[#7a4300]' },
    { estado: 'En proceso', active: 'border-[#0a4aad] bg-[#d6e6ff] text-[#0a4aad]' },
    { estado: 'Completada', active: 'border-[#0b5a43] bg-[#d2efe3] text-[#0b5a43]' },
  ];

  protected fotos = rxResource<Foto[], number>({
    params: () => this.incidencia().id,
    stream: ({ params }) => this.service.getImagenes(params),
    defaultValue: [],
  });
  protected imagenes = computed(() => rows(this.fotos).map((foto) => ({ ...foto, source: this.service.getImage(foto.id) as Observable<Blob> })));

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => element.focus());
  }

  protected setEstado(estado: EstadoIncidencia) {
    const incidencia = this.incidencia();
    if (estado === incidencia.estado) return;
    this.saving.set(true);
    this.service.modificarEstado(incidencia.id, estado).subscribe({
      next: () => {
        this.saving.set(false);
        this.changed.emit({ ...incidencia, estado });
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('No se ha podido cambiar el estado. Inténtalo de nuevo.');
      },
    });
  }

  protected async edit() {
    const incidencia = this.incidencia();
    let descripcion = incidencia.descripcion;
    const saved = await this.forms.open({
      title: 'Editar incidencia',
      action: 'Guardar cambios',
      success: 'Incidencia guardada.',
      fields: [{ name: 'descripcion', label: 'Descripción', type: 'textarea', value: descripcion }],
      save: (value) => this.service.updateDescripcion(incidencia.id, (descripcion = value.descripcion)),
    });
    if (saved) this.changed.emit({ ...incidencia, descripcion });
  }

  protected async remove() {
    const { id, descripcion } = this.incidencia();
    const question = {
      title: '¿Eliminar esta incidencia?',
      text: `Se borrará «${descripcion}» con sus fotos. No se puede deshacer.`,
      action: 'Eliminar incidencia',
    };
    if (await this.confirm.run(question, this.service.deleteIncidencia(id), 'Incidencia eliminada.')) this.removed.emit();
  }

  protected async removeFoto({ id, path }: Foto) {
    const question = { title: '¿Eliminar esta foto?', text: 'No se puede deshacer.', action: 'Eliminar foto' };
    const request = this.service.deleteImagen(id, this.incidencia().id, path);
    if (await this.confirm.run(question, request, 'Foto eliminada.')) this.fotos.reload();
  }

  protected enlarge(source: Observable<Blob>) {
    this.dialog.open(FotoAmpliada, { data: source, ariaLabel: 'Foto ampliada', width: 'min(70rem, calc(100vw - 1.5rem))', panelClass: ['overflow-hidden', 'rounded-lg'] });
  }
}
