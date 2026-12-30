import { DatePipe, formatDate } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Espacio, ReservaVecino } from '../../core/modelos/modelos';
import { EspaciosService } from '../../core/services/espacios/espacios.service';
import { ReservasService } from '../../core/services/reservas/reservas.service';
import { Session } from '../../core/session';
import { PageHead } from '../../layout/page-head';
import { LoadState, rows } from '../../shared/ui/load-state';
import { Toast } from '../../shared/ui/toast';

@Component({
  selector: 'app-reservas-vecino',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, LoadState, PageHead],
  templateUrl: './reservas.html',
})
export class ReservasVecino {
  private service = inject(ReservasService);
  private espaciosService = inject(EspaciosService);
  private session = inject(Session);
  private toast = inject(Toast);

  protected rows = rows;
  protected today = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  protected espacio = signal<number | null>(null);
  protected fecha = signal('');

  protected espacios = rxResource<Espacio[], unknown>({ stream: () => this.espaciosService.getEspacios(), defaultValue: [] });
  protected reservas = rxResource<ReservaVecino[], unknown>({ stream: () => this.service.getReservasAnteriores(), defaultValue: [] });
  protected horas = rxResource({
    params: () => {
      const espacio = this.espacio();
      const fecha = this.fecha();
      return espacio && fecha >= this.today ? { espacio, fecha } : undefined;
    },
    stream: ({ params }) => this.service.getHoras(params.fecha, String(params.espacio)),
    defaultValue: [],
  });
  /** Cambiar de espacio o de día descarta la hora elegida. */
  protected hora = linkedSignal<unknown, string | null>({
    source: () => [this.espacio(), this.fecha()],
    computation: () => null,
  });

  protected proximas = computed(() => rows(this.reservas).filter(({ fecha }) => fecha.slice(0, 10) >= this.today).reverse());
  protected pasadas = computed(() => rows(this.reservas).filter(({ fecha }) => fecha.slice(0, 10) < this.today));
  protected sending = signal(false);

  protected submit(event: Event) {
    event.preventDefault();
    const user = this.session.user();
    const [espacio, fecha, hora] = [this.espacio(), this.fecha(), this.hora()];
    if (!user || !espacio || !fecha || !hora || this.sending()) return;

    this.sending.set(true);
    this.service.createReserva({ espacio, fecha, hora, id_usuario: user.id, email: user.email }).subscribe({
      next: () => {
        this.sending.set(false);
        this.espacio.set(null);
        this.fecha.set('');
        this.toast.success('Reserva hecha.');
        this.reservas.reload();
      },
      error: () => {
        this.sending.set(false);
        this.toast.error('No se ha podido hacer la reserva. Puede que esa hora ya esté ocupada.');
        this.hora.set(null);
        this.horas.reload();
      },
    });
  }
}
