import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { Icon } from './icon';

@Component({
  selector: 'app-search-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  host: { class: 'relative block w-full sm:w-68' },
  template: `
    <app-icon name="search" [size]="20" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
    <input type="search" class="field min-h-11.5 py-2 pl-10" [attr.aria-label]="label()" [placeholder]="label()"
      [value]="value()" (input)="value.set($any($event.target).value)" />
  `,
})
export class SearchField {
  readonly label = input.required<string>();
  readonly value = model('');
}

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Busca sin distinguir mayúsculas ni tildes. */
export const matches = (term: string, ...values: (string | null | undefined)[]) =>
  plain(values.join(' ')).includes(plain(term.trim()));
