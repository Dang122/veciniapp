import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Session } from '../core/session';
import { Icon, IconName } from '../shared/ui/icon';
import { Logo } from '../shared/ui/logo';

interface Item {
  path: string;
  label: string;
  icon: IconName;
}

const vecino: Item[] = [
  { path: '/components/dashboard-user', label: 'Inicio', icon: 'home' },
  { path: '/components/reserva', label: 'Reservas', icon: 'calendar' },
  { path: '/components/incidencia', label: 'Incidencias', icon: 'alert' },
  { path: '/components/perfil', label: 'Perfil', icon: 'user' },
];

const admin: Item[] = [
  { path: '/components/dashboard', label: 'Inicio', icon: 'home' },
  { path: '/components/incidencias', label: 'Incidencias', icon: 'alert' },
  { path: '/components/reservas-admin', label: 'Reservas', icon: 'calendar' },
  { path: '/components/anuncios', label: 'Anuncios', icon: 'note' },
  { path: '/components/users', label: 'Usuarios', icon: 'users' },
  { path: '/components/residencias', label: 'Residencias', icon: 'building' },
];

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, Logo],
  templateUrl: './shell.html',
})
export class Shell {
  protected session = inject(Session);
  protected items = computed(() => (this.session.isAdmin() ? admin : vecino));
}
