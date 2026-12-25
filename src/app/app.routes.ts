import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';

const admin = { canActivate: [roleGuard], data: { expectedRole: 'admin' } };

export const routes: Routes = [
  { path: '', redirectTo: '/auth', pathMatch: 'full' },
  { path: 'auth', loadComponent: () => import('./auth/login/login.component').then((m) => m.LoginComponent) },
  {
    path: 'components',
    children: [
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
      // Vecino
      {
        path: 'dashboard-user',
        loadComponent: () => import('./components/dashboard-user/dashboard-user.component').then((m) => m.DashboardUserComponent),
      },
      {
        path: 'incidencia',
        loadComponent: () => import('./components/incidencias/incidencia-user/incidencia-user.component').then((m) => m.IncidenciaUserComponent),
      },
      {
        path: 'reserva',
        loadComponent: () => import('./components/reservas/reservas.component').then((m) => m.ReservasComponent),
      },
      {
        path: 'error_404',
        loadComponent: () => import('./components/error-404/error-404.component').then((m) => m.ErrorComponent),
      },
    ],
  },
  { path: '**', redirectTo: '/components/error_404' },
];
