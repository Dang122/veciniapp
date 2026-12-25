import { ChangeDetectionStrategy, Component, effect, input, signal } from '@angular/core';
import { Observable } from 'rxjs';

/** Imagen protegida: la API exige el token, así que se descarga como blob. Si falla, no ocupa espacio. */
@Component({
  selector: 'app-photo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block overflow-hidden bg-pale', '[hidden]': 'failed()' },
  template: `@if (url(); as src) { <img [src]="src" [alt]="alt()" class="size-full object-cover" /> }`,
})
export class Photo {
  readonly source = input.required<Observable<Blob>>();
  readonly alt = input('');
  protected url = signal<string | null>(null);
  protected failed = signal(false);

  constructor() {
    effect((onCleanup) => {
      let created: string | undefined;
      this.failed.set(false);
      const download = this.source().subscribe({
        next: (blob) => this.url.set((created = URL.createObjectURL(blob))),
        error: () => this.failed.set(true),
      });
      onCleanup(() => {
        download.unsubscribe();
        if (created) URL.revokeObjectURL(created);
      });
    });
  }
}
