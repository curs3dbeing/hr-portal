import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FieldTree, FormField, form, required, submit } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Auth } from '../../../core/services/auth';
import { Session } from '../../../core/services/session';

interface LoginFormModel {
  username: string;
  password: string;
}

class FieldErrorStateMatcher implements ErrorStateMatcher {
  constructor(private readonly field: FieldTree<string>) {}

  isErrorState(): boolean {
    const state = this.field();
    return state.touched() && state.invalid();
  }
}

function resolveLoginError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Сервер недоступен. Убедитесь, что json-server запущен, и попробуйте снова.';
    }
    if (error.status === 401) {
      return 'Неверное имя пользователя или пароль';
    }
  }
  return 'Не удалось войти. Попробуйте ещё раз.';
}

@Component({
  selector: 'app-login-page',
  imports: [
    FormField,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly auth = inject(Auth);
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected readonly credentials = signal<LoginFormModel>({
    username: '',
    password: '',
  });

  protected readonly loginForm = form(this.credentials, (path) => {
    required(path.username, { message: 'Введите имя пользователя' });
    required(path.password, { message: 'Введите пароль' });
  });

  protected readonly usernameMatcher = new FieldErrorStateMatcher(this.loginForm.username);
  protected readonly passwordMatcher = new FieldErrorStateMatcher(this.loginForm.password);

  protected readonly loginError = signal<string | null>(null);

  protected readonly isSubmitDisabled = computed(
    () => !this.loginForm().valid() || this.loginForm().submitting(),
  );

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();

    this.loginForm().markAsTouched();
    if (!this.loginForm().valid()) {
      return;
    }

    this.loginError.set(null);

    await submit(this.loginForm, async (fieldTree) => {
      const value = fieldTree().value();

      try {
        const response = await firstValueFrom(
          this.auth.login({ username: value.username.trim(), password: value.password }),
        );

        this.session.start(response);
        await this.router.navigate(['/employees']);
      } catch (error: unknown) {
        this.loginError.set(resolveLoginError(error));
      }

      return undefined;
    });
  }
}
