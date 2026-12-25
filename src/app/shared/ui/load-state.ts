import { ChangeDetectionStrategy, Component, ResourceRef, input } from '@angular/core';

/** Lista ya cargada, o vacía si aún no hay datos o la carga falló: leer `value()` tras un error lanza una excepción. */
export const rows = <T>(data: ResourceRef<T[]>): T[] => (data.hasValue() ? data.value() : []);

/** Carga, error con reintento o lista vacía. Con datos muestra su contenido. */
@Component({
  selector: 'app-load-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @if (data().error()) {
      <div role="alert" class="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-danger-soft p-4 text-danger">
        <span class="font-medium">No se ha podido cargar. Comprueba tu conexión.</span>
        <button type="button" class="button bg-white" (click)="data().reload()">Reintentar</button>
      </div>
    } @else if (data().status() === 'loading') {
      <div role="status" class="animate-pulse space-y-3">
        <span class="sr-only">Cargando</span>
        <div class="h-16 rounded-lg bg-pale"></div>
        <div class="h-16 rounded-lg bg-pale"></div>
      </div>
    } @else if (data().value().length === 0) {
      <p class="rounded-lg bg-pale p-4 text-muted">{{ empty() }}</p>
    } @else {
      <ng-content />
    }
  `,
})
export class LoadState {
  readonly data = input.required<ResourceRef<unknown[]>>();
  readonly empty = input.required<string>();
}
