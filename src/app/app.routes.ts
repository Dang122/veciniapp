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
      // Administración
      {
        path: 'dashboard', ...admin,
        loadComponent: () => import('./components/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'users', ...admin,
        loadComponent: () => import('./components/users/users.component').then((m) => m.UsersComponent),
      },
      {
        path: 'incidencias', ...admin,
        loadComponent: () => import('./components/incidencias/incidencias.component').then((m) => m.IncidenciasComponent),
      },
      {
        path: 'anuncios', ...admin,
        loadComponent: () => import('./components/anuncios/anuncios.component').then((m) => m.AnunciosComponent),
      },
      {
        path: 'reservas-admin', ...admin,
        loadComponent: () => import('./components/reservas-admin/reservas-admin.component').then((m) => m.ReservasAdminComponent),
      },
      {
        path: 'residencias', ...admin,
        loadComponent: () => import('./components/residencias/residencias.component').then((m) => m.ResidenciasComponent),
      },
      // Con la estructura nueva
      {
        path: '', canActivate: [sessionGuard],
        loadComponent: () => import('./layout/shell').then((m) => m.Shell),
        children: [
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
