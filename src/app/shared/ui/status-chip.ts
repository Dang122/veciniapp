import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { EstadoIncidencia } from '../../core/modelos/modelos';

const colors: Record<EstadoIncidencia, string> = {
  'Pendiente': 'bg-[#ffe8c2] text-[#7a4300]',
  'En proceso': 'bg-[#d6e6ff] text-[#0a4aad]',
  'Completada': 'bg-[#d2efe3] text-[#0b5a43]',
};

@Component({
  selector: 'app-status-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="inline-block rounded-md px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap" [class]="color()">{{ status() }}</span>`,
})
export class StatusChip {
  readonly status = input.required<EstadoIncidencia>();
  protected color = () => colors[this.status()];
}
