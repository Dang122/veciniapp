import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Session } from '../core/session';

/** Título de pantalla. Para el vecino, sobre la cabecera azul y rematado por la cornisa. */
@Component({
  selector: 'app-page-head',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @if (session.isAdmin()) {
      <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-[32px] leading-tight tracking-tight">{{ heading() }}</h1>
        <ng-content />
      </div>
    } @else {
      <div class="border-b-10 border-ink bg-brand text-white">
        <div class="mx-auto max-w-5xl px-5 pt-5 pb-6">
          <h1 class="text-[32px] leading-tight tracking-tight">{{ heading() }}</h1>
          @if (subtitle()) { <p class="text-[17px] font-medium">{{ subtitle() }}</p> }
        </div>
      </div>
    }
  `,
})
export class PageHead {
  readonly heading = input.required<string>();
  readonly subtitle = input<string>();
  protected session = inject(Session);
}
