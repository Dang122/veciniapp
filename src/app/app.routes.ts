import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';
import { sessionGuard } from './core/guards/session.guard';

const admin = { canActivate: [roleGuard], data: { expectedRole: 'admin' } };

export const routes: Routes = [
  { path: '', redirectTo: '/auth', pathMatch: 'full' },
  { path: 'auth', loadComponent: () => import('./features/auth/login').then((m) => m.Login) },
  {
    path: 'components',
    children: [
      { path: 'error_404', loadComponent: () => import('./features/error/not-found').then((m) => m.NotFound) },
      {
        path: '', canActivate: [sessionGuard],
        loadComponent: () => import('./layout/shell').then((m) => m.Shell),
        children: [
          // Administración
          { path: 'dashboard', ...admin, loadComponent: () => import('./features/admin/inicio').then((m) => m.InicioAdmin) },
          { path: 'incidencias', ...admin, loadComponent: () => import('./features/admin/incidencias').then((m) => m.IncidenciasAdmin) },
          { path: 'reservas-admin', ...admin, loadComponent: () => import('./features/admin/reservas').then((m) => m.ReservasAdmin) },
          { path: 'anuncios', ...admin, loadComponent: () => import('./features/admin/anuncios').then((m) => m.AnunciosAdmin) },
          { path: 'users', ...admin, loadComponent: () => import('./features/admin/usuarios').then((m) => m.UsuariosAdmin) },
          { path: 'residencias', ...admin, loadComponent: () => import('./features/admin/residencias').then((m) => m.ResidenciasAdmin) },
          // Vecino
          { path: 'dashboard-user', loadComponent: () => import('./features/vecino/inicio').then((m) => m.InicioVecino) },
          { path: 'incidencia', loadComponent: () => import('./features/vecino/incidencias').then((m) => m.IncidenciasVecino) },
          { path: 'reserva', loadComponent: () => import('./features/vecino/reservas').then((m) => m.ReservasVecino) },
          { path: 'perfil', loadComponent: () => import('./features/perfil/perfil').then((m) => m.Perfil) },
        ],
      },
    ],
  },
  { path: '**', redirectTo: '/components/error_404' },
];
