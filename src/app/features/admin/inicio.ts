import { DatePipe, formatDate } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Espacio, Incidencia, Reserva } from '../../core/modelos/modelos';
import { EspaciosService } from '../../core/services/espacios/espacios.service';
import { IncidenciasService } from '../../core/services/incidencias/incidencias.service';
import { ReservasService } from '../../core/services/reservas/reservas.service';
import { Session } from '../../core/session';
import { PageHead } from '../../layout/page-head';
import { LoadState, rows } from '../../shared/ui/load-state';
import { StatusChip } from '../../shared/ui/status-chip';
import { useResidencias, useUsuarios } from './directorio';

@Component({
  selector: 'app-inicio-admin',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, LoadState, PageHead, RouterLink, StatusChip],
  template: `
    <app-page-head [heading]="'Hola, ' + session.user()?.name" />
    <div class="grid gap-10 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section>
        <div class="mb-2 flex items-baseline justify-between gap-4">
          <h2 class="text-[22px]">Incidencias por resolver</h2>
          <a routerLink="/components/incidencias" class="py-2 font-semibold text-action underline underline-offset-3">Ver todas</a>
        </div>
        <app-load-state [data]="incidencias" empty="No hay incidencias.">
          <ul class="divide-y divide-line border-y border-line">
            @for (incidencia of abiertas().slice(0, 6); track incidencia.id) {
              <li><a routerLink="/components/incidencias" [queryParams]="{ id: incidencia.id }" class="flex items-center justify-between gap-4 px-2 py-3.5 hover:bg-pale">
                <span class="min-w-0"><strong class="line-clamp-2 font-semibold wrap-anywhere">{{ incidencia.descripcion }}</strong>
                  <span class="text-[15px] text-muted">{{ residencias.name(incidencia.residencia) }}, {{ incidencia.fecha | date: "d 'de' MMMM" }}</span></span>
                <app-status-chip [status]="incidencia.estado" />
              </a></li>
            } @empty { <li class="py-4 text-muted">Todo resuelto. No queda ninguna abierta.</li> }
          </ul>
        </app-load-state>
      </section>
      <section>
        <div class="mb-2 flex items-baseline justify-between gap-4">
          <h2 class="text-[22px]">Próximas reservas</h2>
          <a routerLink="/components/reservas-admin" class="py-2 font-semibold text-action underline underline-offset-3">Ver todas</a>
        </div>
        <app-load-state [data]="reservas" empty="Todavía no hay reservas.">
          <ul class="divide-y divide-line border-y border-line">
            @for (reserva of proximas(); track reserva.id) {
              <li class="px-2 py-3.5"><strong class="font-semibold">{{ espacio(reserva.id_espacio) }}</strong>
                <span class="block text-[15px] text-muted">{{ reserva.fecha | date: "EEEE d 'de' MMMM" }}, {{ reserva.hora.slice(0, 5) }}. {{ usuarios.name(reserva.id_vecino) }}</span></li>
            } @empty { <li class="py-4 text-muted">No hay reservas próximas.</li> }
          </ul>
        </app-load-state>
      </section>
    </div>
  `,
})
export class InicioAdmin {
  private incidenciasService = inject(IncidenciasService);
  private reservasService = inject(ReservasService);
  private espaciosService = inject(EspaciosService);
  protected session = inject(Session);
  protected residencias = useResidencias();
  protected usuarios = useUsuarios();

  protected incidencias = rxResource<Incidencia[], unknown>({ stream: () => this.incidenciasService.getIncidencias(), defaultValue: [] });
  protected reservas = rxResource<Reserva[], unknown>({ stream: () => this.reservasService.getReservas(), defaultValue: [] });
  private espacios = rxResource<Espacio[], unknown>({ stream: () => this.espaciosService.getEspacios(), defaultValue: [] });

  protected abiertas = computed(() => rows(this.incidencias).filter(({ estado }) => estado !== 'Completada').sort((a, b) => b.id - a.id));
  protected proximas = computed(() => {
    const today = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    return rows(this.reservas)
      .filter(({ fecha }) => fecha.slice(0, 10) >= today)
      .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
      .slice(0, 6);
  });

  protected espacio(id: number) {
    return rows(this.espacios).find((espacio) => espacio.id === id)?.nombre ?? '—';
  }
}
