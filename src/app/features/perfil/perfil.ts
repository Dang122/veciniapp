import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Usuario } from '../../core/modelos/modelos';
import { UsersService } from '../../core/services/users/users.service';
import { Session } from '../../core/session';
import { PageHead } from '../../layout/page-head';
import { FilePicker } from '../../shared/ui/file-picker';
import { Photo } from '../../shared/ui/photo';
import { Toast } from '../../shared/ui/toast';

const samePassword = (group: AbstractControl) =>
  group.get('nueva')?.value === group.get('repetida')?.value ? null : { mismatch: true };

@Component({
  selector: 'app-perfil',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FilePicker, PageHead, Photo],
  templateUrl: './perfil.html',
})
export class Perfil {
  private users = inject(UsersService);
  private toast = inject(Toast);
  private fb = inject(NonNullableFormBuilder);
  protected session = inject(Session);

  protected foto = signal(this.users.getFoto(this.session.user()?.id));
  protected files = signal<File[]>([]);
  protected state = signal<'loading' | 'ready' | 'error'>('loading');
  protected saving = signal(false);
  protected changing = signal(false);

  protected datos = this.fb.group({
    nombre: ['', Validators.required],
    apellidos: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    telefono: [''],
    direccion: [''],
  });
  protected clave = this.fb.group(
    {
      actual: ['', Validators.required],
      nueva: ['', [Validators.required, Validators.minLength(6)]],
      repetida: ['', Validators.required],
    },
    { validators: samePassword },
  );

  private destroyed = takeUntilDestroyed<Usuario>();

  constructor() {
    this.load();
  }

  protected load() {
    this.state.set('loading');
    this.users.obtenerDatosUsuario().pipe(this.destroyed).subscribe({
      next: ({ nombre, apellidos, email, telefono, direccion }) => {
        this.datos.setValue({ nombre, apellidos, email, telefono: telefono ?? '', direccion: direccion ?? '' });
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });
  }

  protected save() {
    this.datos.markAllAsTouched();
    if (this.datos.invalid || this.saving()) return;

    const body = new FormData();
    for (const [name, value] of Object.entries(this.datos.getRawValue())) body.append(name, value);
    const [foto] = this.files();
    if (foto) body.append('foto', foto);

    const { nombre, email } = this.datos.getRawValue();
    this.saving.set(true);
    this.users.editarPerfil(body).subscribe({
      next: () => {
        this.saving.set(false);
        this.files.set([]);
        this.session.update({ name: nombre, email });
        if (foto) this.foto.set(this.users.getFoto(this.session.user()?.id));
        this.toast.success('Perfil guardado.');
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('No se ha podido guardar el perfil. Inténtalo de nuevo.');
      },
    });
  }

  protected changePassword() {
    this.clave.markAllAsTouched();
    if (this.clave.invalid || this.changing()) return;

    const { actual, nueva } = this.clave.getRawValue();
    this.changing.set(true);
    this.users.cambiarContrasena(actual, nueva).subscribe({
      next: () => {
        this.changing.set(false);
        this.clave.reset();
        this.toast.success('Contraseña cambiada.');
      },
      error: (error: HttpErrorResponse) => {
        this.changing.set(false);
        this.toast.error(
          error.status === 401
            ? 'La contraseña actual no es correcta.'
            : 'No se ha podido cambiar la contraseña. Inténtalo de nuevo.',
        );
      },
    });
  }

  protected invalid(control: AbstractControl) {
    return control.touched && control.invalid;
  }
}
