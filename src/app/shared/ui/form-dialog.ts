import { DIALOG_DATA, Dialog, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, Injectable, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { Observable, firstValueFrom } from 'rxjs';
import { errorMessage } from './error-message';
import { FilePicker } from './file-picker';
import { Icon } from './icon';
import { Toast } from './toast';

export interface Field {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'password' | 'date' | 'textarea' | 'select';
  value?: unknown;
  options?: { value: unknown; label: string }[];
  /** Todos los campos son obligatorios salvo que se indique. */
  optional?: boolean;
  minLength?: number;
  hint?: string;
}

export interface FormRequest {
  title: string;
  action: string;
  success: string;
  fields: Field[];
  files?: { label: string; multiple?: boolean };
  save: (value: any, files: File[]) => Observable<unknown>;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FilePicker, Icon],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" class="max-h-[92dvh] overflow-y-auto border-t-10 border-ink bg-white p-5 sm:p-6" novalidate>
      <div class="flex items-start justify-between gap-3">
        <h2 id="form-title" class="pt-1.5 text-2xl leading-tight">{{ data.title }}</h2>
        <button type="button" class="icon-button bg-pale" aria-label="Cerrar" (click)="ref.close()"><app-icon name="close" /></button>
      </div>
      <div class="mt-5 space-y-4.5">
        @for (field of data.fields; track field.name) {
          <div>
            <label class="label" [for]="'f-' + field.name">{{ field.label }}</label>
            @switch (field.type) {
              @case ('textarea') {
                <textarea rows="4" class="field" [id]="'f-' + field.name" [formControlName]="field.name"
                  [attr.aria-invalid]="invalid(field)" [attr.aria-describedby]="'f-' + field.name + '-help'"></textarea>
              }
              @case ('select') {
                <select class="field" [id]="'f-' + field.name" [formControlName]="field.name"
                  [attr.aria-invalid]="invalid(field)" [attr.aria-describedby]="'f-' + field.name + '-help'">
                  <option [ngValue]="null" disabled>Elige una opción</option>
                  @for (option of field.options; track option.value) {
                    <option [ngValue]="option.value">{{ option.label }}</option>
                  }
                </select>
              }
              @default {
                <input class="field" [type]="field.type ?? 'text'" autocomplete="off" [id]="'f-' + field.name" [formControlName]="field.name"
                  [attr.aria-invalid]="invalid(field)" [attr.aria-describedby]="'f-' + field.name + '-help'" />
              }
            }
            <p [id]="'f-' + field.name + '-help'">
              @if (invalid(field)) { <span class="field-error block">{{ problem(field) }}</span> }
              @else if (field.hint) { <span class="mt-1.5 block text-[15px] text-muted">{{ field.hint }}</span> }
            </p>
          </div>
        }
        @if (data.files; as picker) {
          <app-file-picker [label]="picker.label" [multiple]="picker.multiple ?? false" [(files)]="files" />
        }
        @if (error()) {
          <p role="alert" class="rounded-lg bg-danger-soft px-4 py-3 font-medium text-danger">{{ error() }}</p>
        }
      </div>
      <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" class="button button-quiet" (click)="ref.close()">Cancelar</button>
        <button type="submit" class="button button-primary" [disabled]="saving()">{{ saving() ? 'Guardando…' : data.action }}</button>
      </div>
    </form>
  `,
})
export class FormDialog {
  protected data = inject<FormRequest>(DIALOG_DATA);
  protected ref = inject<DialogRef<boolean>>(DialogRef);
  protected files = signal<File[]>([]);
  protected saving = signal(false);
  protected error = signal('');

  readonly form = new FormGroup(
    Object.fromEntries(
      this.data.fields.map((field) => {
        const rules: ValidatorFn[] = field.optional ? [] : [Validators.required];
        if (field.type === 'email') rules.push(Validators.email);
        if (field.minLength) rules.push(Validators.minLength(field.minLength));
        return [field.name, new FormControl(field.value ?? (field.type === 'select' ? null : ''), rules)];
      }),
    ),
  );

  protected invalid({ name }: Field) {
    const control = this.form.controls[name];
    return control.touched && control.invalid;
  }

  protected problem({ name, type, minLength }: Field) {
    const errors = this.form.controls[name].errors;
    if (errors?.['required']) return type === 'select' ? 'Elige una opción.' : 'Rellena este campo.';
    return errors?.['minlength'] ? `Usa al menos ${minLength} caracteres.` : 'Escribe un email válido.';
  }

  protected submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    this.data.save(this.form.getRawValue(), this.files()).subscribe({
      next: () => this.ref.close(true),
      error: (error) => {
        this.saving.set(false);
        this.error.set(errorMessage(error, 'No se ha podido guardar. Inténtalo de nuevo.'));
      },
    });
  }
}

@Injectable({ providedIn: 'root' })
export class Forms {
  private dialog = inject(Dialog);
  private toast = inject(Toast);

  /** Abre el formulario. Devuelve si se ha guardado. */
  async open(data: FormRequest): Promise<boolean> {
    const ref = this.dialog.open<boolean>(FormDialog, {
      data,
      ariaLabelledBy: 'form-title',
      autoFocus: 'input, textarea, select',
      width: 'min(34rem, calc(100vw - 1.5rem))',
      panelClass: ['overflow-hidden', 'rounded-lg', 'shadow-xl'],
    });
    const saved = (await firstValueFrom(ref.closed)) ?? false;
    if (saved) this.toast.success(data.success);
    return saved;
  }
}

/** Convierte un formulario en `FormData` para las peticiones con archivos. */
export function toFormData(value: Record<string, unknown>): FormData {
  const body = new FormData();
  for (const [name, item] of Object.entries(value)) body.append(name, String(item ?? ''));
  return body;
}
