import { DIALOG_DATA, Dialog, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, Injectable, inject } from '@angular/core';
import { Observable, firstValueFrom } from 'rxjs';
import { errorMessage } from './error-message';
import { Toast } from './toast';

interface Question {
  title: string;
  text: string;
  /** Verbo de la acción: «Eliminar incidencia». */
  action: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="border-t-10 border-ink bg-white p-6">
      <h2 id="confirm-title" class="text-2xl leading-tight">{{ question.title }}</h2>
      <p class="mt-2 text-muted">{{ question.text }}</p>
      <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" class="button button-quiet" (click)="ref.close(false)">Cancelar</button>
        <button type="button" class="button button-danger" (click)="ref.close(true)">{{ question.action }}</button>
      </div>
    </div>
  `,
})
class ConfirmDialog {
  protected question = inject<Question>(DIALOG_DATA);
  protected ref = inject<DialogRef<boolean>>(DialogRef);
}

@Injectable({ providedIn: 'root' })
export class Confirm {
  private dialog = inject(Dialog);
  private toast = inject(Toast);

  async ask(question: Question): Promise<boolean> {
    const ref = this.dialog.open<boolean>(ConfirmDialog, {
      data: question,
      role: 'alertdialog',
      ariaLabelledBy: 'confirm-title',
      width: 'min(28rem, calc(100vw - 2rem))',
      panelClass: ['overflow-hidden', 'rounded-lg', 'shadow-xl'],
    });
    return (await firstValueFrom(ref.closed)) ?? false;
  }

  /** Pregunta, ejecuta la petición y avisa del resultado. Devuelve si se ha completado. */
  async run(question: Question, request: Observable<unknown>, success: string): Promise<boolean> {
    if (!(await this.ask(question))) return false;
    try {
      await firstValueFrom(request);
      this.toast.success(success);
      return true;
    } catch (error) {
      this.toast.error(errorMessage(error, 'No se ha podido eliminar. Inténtalo de nuevo.'));
      return false;
    }
  }
}
