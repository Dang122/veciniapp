import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Session } from '../../core/session';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <main class="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-6 py-10 text-center">
      <img src="assets/svg/error-404.svg" alt="" class="w-full max-w-xs" />
      <h1 class="text-[32px] leading-tight">No encontramos esta página</h1>
      <p class="text-muted">Puede que ya no exista o que tu cuenta no tenga acceso.</p>
      <a [routerLink]="home()" class="button button-primary mt-2">Volver al inicio</a>
    </main>
  `,
})
export class NotFound {
  private session = inject(Session);
  protected home = computed(() => {
    if (!this.session.user()) return '/auth';
    return this.session.isAdmin() ? '/components/dashboard' : '/components/dashboard-user';
  });
}
