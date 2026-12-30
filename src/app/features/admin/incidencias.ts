import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, numberAttribute, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { EstadoIncidencia, Incidencia } from '../../core/modelos/modelos';
import { IncidenciasService } from '../../core/services/incidencias/incidencias.service';
import { Session } from '../../core/session';
import { PageHead } from '../../layout/page-head';
import { Forms, toFormData } from '../../shared/ui/form-dialog';
import { Icon } from '../../shared/ui/icon';
import { LoadState, rows } from '../../shared/ui/load-state';
import { SearchField, matches } from '../../shared/ui/search-field';
import { StatusChip } from '../../shared/ui/status-chip';
import { useResidencias, useUsuarios } from './directorio';
import { IncidenciaDetalle } from './incidencia-detalle';

const filters: { estado: EstadoIncidencia | null; label: string }[] = [
  { estado: null, label: 'Todas' },
  { estado: 'Pendiente', label: 'Pendientes' },
  { estado: 'En proceso', label: 'En proceso' },
  { estado: 'Completada', label: 'Completadas' },
];

@Component({
  selector: 'app-incidencias-admin',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, Icon, IncidenciaDetalle, LoadState, PageHead, SearchField, StatusChip],
  templateUrl: './incidencias.html',
})
export class IncidenciasAdmin {
  private service = inject(IncidenciasService);
  private session = inject(Session);
  private forms = inject(Forms);

  /** `?id=3` abre esa incidencia directamente. */
  readonly id = input(NaN, { transform: numberAttribute });
  protected selectedId = linkedSignal(() => this.id());

  protected incidencias = rxResource<Incidencia[], unknown>({ stream: () => this.service.getIncidencias(), defaultValue: [] });
  protected residencias = useResidencias();
  protected usuarios = useUsuarios();
  protected estado = signal<EstadoIncidencia | null>(null);
  protected term = signal('');

  protected selected = computed(() => rows(this.incidencias).find(({ id }) => id === this.selectedId()));
  protected tabs = computed(() =>
    filters.map((filter) => ({
      ...filter,
      count: rows(this.incidencias).filter(({ estado }) => !filter.estado || estado === filter.estado).length,
    })),
  );
  protected visible = computed(() =>
    rows(this.incidencias)
      .filter(({ estado }) => !this.estado() || estado === this.estado())
      .filter((i) => matches(this.term(), i.descripcion, this.usuarios.name(i.id_vecino), this.residencias.name(i.residencia)))
      .sort((a, b) => b.id - a.id),
  );

  protected update(changed: Incidencia) {
    this.incidencias.update((list) => list.map((item) => (item.id === changed.id ? changed : item)));
  }

  protected close() {
    this.selectedId.set(NaN);
  }

  protected removed(id: number) {
    this.close();
    this.incidencias.update((list) => list.filter((item) => item.id !== id));
  }

  protected async create() {
    const saved = await this.forms.open({
      title: 'Nueva incidencia',
      action: 'Crear incidencia',
      success: 'Incidencia creada.',
      fields: [
        { name: 'description', label: '¿Qué ocurre y dónde?', type: 'textarea' },
        { name: 'idResidencia', label: 'Residencia', type: 'select', options: this.residencias.options() },
      ],
      files: { label: 'Añadir fotos', multiple: true },
      save: (value, files) => {
        const body = toFormData({ ...value, userId: this.session.user()?.id, status: 'Pendiente', date: new Date().toISOString() });
        for (const file of files) body.append('files', file, file.name);
        return this.service.createIncidence(body);
      },
    });
    if (saved) this.incidencias.reload();
  }
}
