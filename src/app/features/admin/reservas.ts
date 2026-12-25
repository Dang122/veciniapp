import { DatePipe, formatDate } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Espacio, Reserva } from '../../core/modelos/modelos';
import { EspaciosService } from '../../core/services/espacios/espacios.service';
import { ReservasService } from '../../core/services/reservas/reservas.service';
import { PageHead } from '../../layout/page-head';
import { Confirm } from '../../shared/ui/confirm';
import { Forms } from '../../shared/ui/form-dialog';
import { Icon } from '../../shared/ui/icon';
import { LoadState, rows } from '../../shared/ui/load-state';
import { SearchField, matches } from '../../shared/ui/search-field';
import { useResidencias, useUsuarios } from './directorio';

/** De 09:00 a 22:00, como las ofrece la API. */
const horas = Array.from({ length: 14 }, (_, i) => `${String(i + 9).padStart(2, '0')}:00:00`);

@Component({
  selector: 'app-reservas-admin',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, Icon, LoadState, PageHead, SearchField],
  templateUrl: './reservas.html',
})
export class ReservasAdmin {
  private service = inject(ReservasService);
  private espaciosService = inject(EspaciosService);
  private forms = inject(Forms);
  private confirm = inject(Confirm);
  protected rows = rows;

  protected reservas = rxResource<Reserva[], unknown>({ stream: () => this.service.getReservas(), defaultValue: [] });
  protected espacios = rxResource<Espacio[], unknown>({ stream: () => this.espaciosService.getEspacios(), defaultValue: [] });
  protected residencias = useResidencias();
  protected usuarios = useUsuarios();

  private today = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  protected past = signal(false);
  protected term = signal('');
  private groups = computed(() => {
    const byDate = [...rows(this.reservas)].sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    return {
      upcoming: byDate.filter(({ fecha }) => fecha.slice(0, 10) >= this.today),
      past: byDate.filter(({ fecha }) => fecha.slice(0, 10) < this.today).reverse(),
    };
  });
  protected tabs = computed(() => [
    { past: false, label: 'Próximas', count: this.groups().upcoming.length },
    { past: true, label: 'Pasadas', count: this.groups().past.length },
  ]);
  protected visible = computed(() =>
    (this.past() ? this.groups().past : this.groups().upcoming).filter((reserva) =>
      matches(this.term(), this.espacio(reserva.id_espacio), this.usuarios.name(reserva.id_vecino)),
    ),
  );

  protected espacio(id: number) {
    return rows(this.espacios).find((espacio) => espacio.id === id)?.nombre ?? '—';
  }

  protected async editReserva(reserva: Reserva) {
    const saved = await this.forms.open({
      title: 'Editar reserva',
      action: 'Guardar cambios',
      success: 'Reserva guardada.',
      fields: [
        {
          name: 'espacio', label: 'Espacio', type: 'select', value: reserva.id_espacio,
          options: rows(this.espacios).map(({ id, nombre }) => ({ value: id, label: nombre })),
        },
        { name: 'vecino', label: 'Vecino', type: 'select', value: reserva.id_vecino, options: this.usuarios.options() },
        { name: 'fecha', label: 'Día', type: 'date', value: reserva.fecha.slice(0, 10) },
        {
          name: 'hora', label: 'Hora', type: 'select', value: reserva.hora,
          options: [...new Set([...horas, reserva.hora])].sort().map((hora) => ({ value: hora, label: hora.slice(0, 5) })),
        },
      ],
      save: (value) => this.service.editarReserva({ id: reserva.id, ...value }),
    });
    if (saved) this.reservas.reload();
  }

  protected async removeReserva(reserva: Reserva) {
    const question = {
      title: '¿Eliminar esta reserva?',
      text: `${this.usuarios.name(reserva.id_vecino)} perderá su reserva de ${this.espacio(reserva.id_espacio)}. No se puede deshacer.`,
      action: 'Eliminar reserva',
    };
    if (await this.confirm.run(question, this.service.eliminarReserva(reserva.id), 'Reserva eliminada.')) this.reservas.reload();
  }

  protected async editEspacio(espacio?: Espacio) {
    const saved = await this.forms.open({
      title: espacio ? 'Editar espacio' : 'Nuevo espacio',
      action: espacio ? 'Guardar cambios' : 'Crear espacio',
      success: espacio ? 'Espacio guardado.' : 'Espacio creado.',
      fields: [
        { name: 'nombre', label: 'Nombre', value: espacio?.nombre },
        { name: 'descripcion', label: 'Descripción', type: 'textarea', value: espacio?.descripcion },
        { name: 'residencia', label: 'Residencia', type: 'select', value: espacio?.residencia, options: this.residencias.options() },
      ],
      save: (value) =>
        espacio ? this.espaciosService.editarEspacio({ id: espacio.id, ...value }) : this.espaciosService.crearEspacio(value),
    });
    if (saved) this.espacios.reload();
  }

  protected async removeEspacio({ id, nombre }: Espacio) {
    const question = { title: `¿Eliminar ${nombre}?`, text: 'Los vecinos no podrán reservarlo. No se puede deshacer.', action: 'Eliminar espacio' };
    if (await this.confirm.run(question, this.espaciosService.eliminarEspacio(id), 'Espacio eliminado.')) this.espacios.reload();
  }
}
