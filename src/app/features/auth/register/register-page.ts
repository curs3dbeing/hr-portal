import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';
import { UserRole } from '../../../core/models/auth';
import { RegisterUserRequestDto } from '../../../core/models/auth-dto';
import { Auth } from '../../../core/services/auth';
import { integerValidator } from '../../../shared/validators/integer';
import {
  PasswordMismatchErrorStateMatcher,
  passwordsMatchValidator,
} from '../../../shared/validators/passwords-match';
import { uniqueUsernameValidator } from '../validators/unique-username';

interface RegisterFormControls {
  readonly username: FormControl<string>;
  readonly password: FormControl<string>;
  readonly repeatPassword: FormControl<string>;
  readonly role: FormControl<UserRole>;
  readonly employeeId: FormControl<number | null>;
}

const SUCCESS_MESSAGE = 'Регистрация прошла успешно';
const SUCCESS_MESSAGE_DURATION_MS = 4000;

function resolveSubmitError(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.status === 0) {
    return 'Сервер недоступен. Убедитесь, что json-server запущен, и попробуйте снова.';
  }
  return 'Не удалось создать пользователя. Попробуйте ещё раз.';
}

@Component({
  selector: 'app-register-page',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonToggleModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  templateUrl: './register-page.html',
  styleUrl: './register-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPage {
  private readonly auth = inject(Auth);
  private readonly snackBar = inject(MatSnackBar);
  private readonly formDirective = viewChild.required<FormGroupDirective>('formDirective');

  protected readonly passwordMismatchMatcher = new PasswordMismatchErrorStateMatcher();

  protected readonly form = new FormGroup<RegisterFormControls>(
    {
      username: new FormControl<string>('', {
        nonNullable: true,
        validators: [Validators.required],
        asyncValidators: [uniqueUsernameValidator(this.auth)],
      }),
      password: new FormControl<string>('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      repeatPassword: new FormControl<string>('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      role: new FormControl<UserRole>('employee', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      employeeId: new FormControl<number | null>(null, {
        validators: [Validators.required, Validators.min(1), integerValidator],
      }),
    },
    { validators: [passwordsMatchValidator] },
  );

  protected readonly isSubmitting = signal(false);
  protected readonly submitError = signal<string | null>(null);

  private readonly formStatus = toSignal(this.form.statusChanges, {
    initialValue: this.form.status,
  });
  private readonly usernameStatus = toSignal(this.form.controls.username.statusChanges, {
    initialValue: this.form.controls.username.status,
  });

  protected readonly isUsernamePending = computed(() => this.usernameStatus() === 'PENDING');
  protected readonly isSubmitDisabled = computed(
    () => this.formStatus() !== 'VALID' || this.isSubmitting(),
  );

  protected onSubmit(): void {
    this.form.markAllAsTouched();

    const request = this.buildRequest();
    if (!request || this.isSubmitting()) {
      return;
    }

    this.submitError.set(null);
    this.isSubmitting.set(true);

    this.auth
      .register(request)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => this.onRegistered(),
        error: (error: unknown) => this.submitError.set(resolveSubmitError(error)),
      });
  }

  private buildRequest(): RegisterUserRequestDto | null {
    if (this.form.invalid) {
      return null;
    }

    const { username, password, role, employeeId } = this.form.getRawValue();
    if (employeeId === null) {
      return null;
    }

    return { username: username.trim(), password, role, employeeId };
  }

  private onRegistered(): void {
    this.snackBar.open(SUCCESS_MESSAGE, undefined, { duration: SUCCESS_MESSAGE_DURATION_MS });
    this.formDirective().resetForm();
  }
}
