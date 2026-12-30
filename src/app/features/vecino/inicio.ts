import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { Anuncio, Incidencia, Residencia } from '../../core/modelos/modelos';
import { AnunciosService } from '../../core/services/anuncios/anuncios.service';
import { IncidenciasService } from '../../core/services/incidencias/incidencias.service';
import { UsersService } from '../../core/services/users/users.service';
import { Session } from '../../core/session';
import { PageHead } from '../../layout/page-head';
import { Icon } from '../../shared/ui/icon';
import { LoadState, rows } from '../../shared/ui/load-state';
import { Photo } from '../../shared/ui/photo';
import { StatusChip } from '../../shared/ui/status-chip';

@Component({
  selector: 'app-inicio-vecino',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, RouterLink, Icon, LoadState, PageHead, Photo, StatusChip],
  templateUrl: './inicio.html',
})
export class InicioVecino {
  private anunciosService = inject(AnunciosService);
  private incidenciasService = inject(IncidenciasService);
  private usersService = inject(UsersService);
  protected session = inject(Session);

  protected anuncios = rxResource<Anuncio[], unknown>({ stream: () => this.anunciosService.getAnuncios(), defaultValue: [] });
  protected incidencias = rxResource<Incidencia[], unknown>({ stream: () => this.incidenciasService.getIncidenciasUsuario(), defaultValue: [] });
  private residencias = rxResource<Residencia[], unknown>({ stream: () => this.usersService.getResidencias(), defaultValue: [] });

  protected residencia = computed(() => {
    const id = this.session.user()?.residencia;
    return rows(this.residencias).find((residencia) => residencia.id === id)?.nombre;
  });

  /** Del más reciente al más antiguo, cada uno con su imagen ya preparada. */
  protected recientes = computed(() =>
    [...rows(this.anuncios)]
      .sort((a, b) => b.fecha_publicacion.localeCompare(a.fecha_publicacion))
      .map((anuncio) => ({ ...anuncio, foto: anuncio.path_imagen ? (this.anunciosService.getFoto(anuncio.id) as Observable<Blob>) : null })),
  );

  protected abiertas = computed(() =>
    rows(this.incidencias)
      .filter((incidencia) => incidencia.estado !== 'Completada')
      .sort((a, b) => b.id - a.id)
      .slice(0, 2),
  );
}
