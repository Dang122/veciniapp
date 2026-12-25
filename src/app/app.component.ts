import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toasts } from './shared/ui/toast';

@Component({
  selector: 'app-root',
  // Con OnPush, las pantallas antiguas sin signals no se repintan al recibir datos.
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterOutlet, Toasts],
  template: `<router-outlet /><app-toasts />`,
})
export class AppComponent {}
