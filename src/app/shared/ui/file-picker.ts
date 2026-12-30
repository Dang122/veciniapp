import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { Icon } from './icon';

@Component({
  selector: 'app-file-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  host: { class: 'block' },
  template: `
    <label class="flex min-h-13 items-center gap-3 rounded-lg border-[1.5px] border-dashed border-edge px-3.5 font-semibold text-action-dark hover:bg-pale has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-action">
      <app-icon name="photo" />{{ label() }}
      <input type="file" class="sr-only" accept="image/jpeg,image/png,image/gif" [multiple]="multiple()" (change)="add($event)" />
    </label>
    @if (files().length) {
      <ul class="mt-2 divide-y divide-line">
        @for (file of files(); track file) {
          <li class="flex items-center gap-2">
            <span class="min-w-0 flex-1 truncate">{{ file.name }}</span>
            <button type="button" class="grid size-11 place-items-center rounded-lg text-muted hover:bg-pale"
              [attr.aria-label]="'Quitar ' + file.name" (click)="remove(file)"><app-icon name="close" [size]="18" /></button>
          </li>
        }
      </ul>
    }
  `,
})
export class FilePicker {
  readonly label = input.required<string>();
  readonly multiple = input(false);
  readonly files = model<File[]>([]);

  add(event: Event) {
    const field = event.target as HTMLInputElement;
    const chosen = Array.from(field.files ?? []);
    this.files.update((files) => (this.multiple() ? [...files, ...chosen] : chosen));
    field.value = '';
  }

  remove(file: File) {
    this.files.update((files) => files.filter((other) => other !== file));
  }
}
