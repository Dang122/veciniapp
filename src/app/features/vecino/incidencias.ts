import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, booleanAttribute, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Incidencia } from '../../core/modelos/modelos';
import { IncidenciasService } from '../../core/services/incidencias/incidencias.service';
import { Session } from '../../core/session';
import { PageHead } from '../../layout/page-head';
import { Confirm } from '../../shared/ui/confirm';
import { FilePicker } from '../../shared/ui/file-picker';
import { Icon } from '../../shared/ui/icon';
import { LoadState, rows } from '../../shared/ui/load-state';
import { StatusChip } from '../../shared/ui/status-chip';
import { Toast } from '../../shared/ui/toast';

@Component({
  selector: 'app-incidencias-vecino',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FilePicker, Icon, LoadState, PageHead, StatusChip],
  templateUrl: './incidencias.html',
})
export class IncidenciasVecino {
  private service = inject(IncidenciasService);
  private session = inject(Session);
  private toast = inject(Toast);
  private confirm = inject(Confirm);

  /** `?nueva=1` abre el formulario directamente. */
  readonly nueva = input(false, { transform: booleanAttribute });
  protected formOpen = linkedSignal(() => this.nueva());

  protected incidencias = rxResource<Incidencia[], unknown>({ stream: () => this.service.getIncidenciasUsuario(), defaultValue: [] });
  protected recientes = computed(() => [...rows(this.incidencias)].sort((a, b) => b.id - a.id));

  protected descripcion = signal('');
  protected files = signal<File[]>([]);
  protected touched = signal(false);
  protected sending = signal(false);

  protected submit(event: Event) {
    event.preventDefault();
    this.touched.set(true);
    const user = this.session.user();
    const descripcion = this.descripcion().trim();
    if (!user || !descripcion || this.sending()) return;

    const body = new FormData();
    body.append('description', descripcion);
    body.append('userId', user.id);
    body.append('idResidencia', String(user.residencia));
    body.append('status', 'Pendiente');
    body.append('date', new Date().toISOString());
    for (const file of this.files()) body.append('files', file, file.name);

    this.sending.set(true);
    this.service.createIncidence(body).subscribe({
      next: () => {
        this.sending.set(false);
        this.descripcion.set('');
        this.files.set([]);
        this.touched.set(false);
        this.formOpen.set(false);
        this.toast.success('Incidencia enviada. Aquí verás cómo avanza.');
        this.incidencias.reload();
      },
      error: () => {
        this.sending.set(false);
        this.toast.error('No se ha podido enviar la incidencia. Inténtalo de nuevo.');
      },
    });
  }

  protected async remove(incidencia: Incidencia) {
    const confirmed = await this.confirm.ask({
      title: '¿Eliminar esta incidencia?',
      text: `Se borrará «${incidencia.descripcion}» con sus fotos. No se puede deshacer.`,
      action: 'Eliminar incidencia',
    });
    if (!confirmed) return;

    this.service.deleteIncidencia(incidencia.id).subscribe({
      next: () => {
        this.incidencias.update((list) => list.filter(({ id }) => id !== incidencia.id));
        this.toast.success('Incidencia eliminada.');
      },
      error: () => this.toast.error('No se ha podido eliminar la incidencia. Inténtalo de nuevo.'),
    });
  }
}
