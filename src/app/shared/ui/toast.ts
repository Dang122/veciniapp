import { ChangeDetectionStrategy, Component, Injectable, inject, signal } from '@angular/core';
import { Icon } from './icon';

interface Message {
  id: number;
  text: string;
  kind: 'success' | 'error';
}

@Injectable({ providedIn: 'root' })
export class Toast {
  private nextId = 0;
  private list = signal<Message[]>([]);
  readonly messages = this.list.asReadonly();

  success(text: string) {
    const id = this.show(text, 'success');
    setTimeout(() => this.dismiss(id), 5000);
  }

  /** Los errores se quedan hasta que se cierran. */
  error(text: string) {
    this.show(text, 'error');
  }

  dismiss(id: number) {
    this.list.update((messages) => messages.filter((message) => message.id !== id));
  }

  private show(text: string, kind: Message['kind']) {
    const id = this.nextId++;
    this.list.update((messages) => [...messages.slice(-2), { id, text, kind }]);
    return id;
  }
}

@Component({
  selector: 'app-toasts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  host: {
    'aria-live': 'polite',
    class: 'pointer-events-none fixed inset-x-4 bottom-24 z-[1100] flex flex-col items-center gap-2 md:bottom-6',
  },
  template: `
    @for (message of toast.messages(); track message.id) {
      <div class="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-lg py-1.5 pr-1.5 pl-4 font-medium text-white shadow-lg shadow-ink/25"
        [class]="message.kind === 'error' ? 'bg-danger' : 'bg-ink'">
        <span class="flex-1 py-2">{{ message.text }}</span>
        <button type="button" class="grid size-11 place-items-center rounded-md hover:bg-white/15" aria-label="Cerrar aviso"
          (click)="toast.dismiss(message.id)"><app-icon name="close" [size]="18" /></button>
      </div>
    }
  `,
})
export class Toasts {
  protected toast = inject(Toast);
}
