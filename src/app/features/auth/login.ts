import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Session } from '../../core/session';
import { Logo } from '../../shared/ui/logo';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, Logo],
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(AuthService);
  private session = inject(Session);
  private router = inject(Router);

  protected error = signal('');
  protected sending = signal(false);
  protected form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected invalid(name: 'email' | 'password') {
    const control = this.form.controls[name];
    return control.touched && control.invalid;
  }

  protected submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.sending()) return;

    this.sending.set(true);
    this.error.set('');
    this.auth.login(this.form.getRawValue()).subscribe({
      next: ({ token, datos }) => {
        this.session.start(token, datos);
        this.router.navigate([datos.rol === 'admin' ? 'components/dashboard' : 'components/dashboard-user']);
      },
      error: (error: HttpErrorResponse) => {
        this.sending.set(false);
        this.error.set(
          error.status === 401
            ? 'El email o la contraseña no son correctos.'
            : 'No se ha podido entrar. Comprueba tu conexión e inténtalo de nuevo.',
        );
      },
    });
  }
}
