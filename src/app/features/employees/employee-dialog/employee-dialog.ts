import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Observable, finalize } from 'rxjs';
import {
  CreateEmployeeRequestDto,
  UpdateEmployeePhoneRequestDto,
  UpdateEmployeeRequestDto,
} from '../../../core/models/employee-dto';
import { EMPLOYEE_STATUS_OPTIONS, Employee, EmployeeStatus } from '../../../core/models/employee';
import { integerValidator } from '../../../shared/validators/integer';
import { formatPhone } from '../../../shared/utils/format-phone';
import { Employees } from '../../../core/services/employees';

export type EmployeeDialogData =
  | { readonly mode: 'create' }
  | { readonly mode: 'edit-full'; readonly employee: Employee }
  | { readonly mode: 'edit-phone'; readonly employee: Employee };

interface EmployeeFormControls {
  readonly employeeId: FormControl<number | null>;
  readonly fullName: FormControl<string>;
  readonly phone: FormControl<string>;
  readonly position: FormControl<string>;
  readonly status: FormControl<EmployeeStatus>;
  readonly salary: FormControl<number | null>;
}

@Component({
  selector: 'app-employee-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './employee-dialog.html',
  styleUrl: './employee-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeDialog {
  readonly data = inject<EmployeeDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<EmployeeDialog, Employee | undefined>);
  private readonly employees = inject(Employees);

  protected readonly statusOptions = EMPLOYEE_STATUS_OPTIONS;
  protected readonly isSaving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  protected readonly isPhoneOnlyMode = computed(() => this.data.mode === 'edit-phone');

  protected readonly dialogTitle = computed(() => {
    switch (this.data.mode) {
      case 'create':
        return 'Новый сотрудник';
      case 'edit-full':
        return 'Редактирование сотрудника';
      case 'edit-phone':
        return 'Изменение номера телефона';
    }
  });

  protected readonly form = this.buildForm();

  protected onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.isSaving()) {
      return;
    }

    this.saveError.set(null);
    this.isSaving.set(true);

    if (this.data.mode === 'edit-phone') {
      const dto: UpdateEmployeePhoneRequestDto = {
        phone: formatPhone(this.form.controls.phone.getRawValue()),
      };
      this.send(this.employees.updatePhone(this.data.employee.id, dto));
      return;
    }

    const raw = this.form.getRawValue();
    if (raw.employeeId === null || raw.salary === null) {
      this.isSaving.set(false);
      return;
    }

    const dto: CreateEmployeeRequestDto & UpdateEmployeeRequestDto = {
      employeeId: raw.employeeId,
      fullName: raw.fullName.trim(),
      phone: formatPhone(raw.phone),
      position: raw.position.trim(),
      status: raw.status,
      salary: raw.salary,
    };

    this.send(
      this.data.mode === 'create'
        ? this.employees.create(dto)
        : this.employees.update(this.data.employee.id, dto),
    );
  }

  private send(request: Observable<Employee>): void {
    request
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: (saved) => this.dialogRef.close(saved),
        error: (error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 0) {
            this.saveError.set('Сервер недоступен. Убедитесь, что json-server запущен.');
          } else {
            this.saveError.set('Не удалось сохранить изменения. Попробуйте снова.');
          }
        },
      });
  }

  private buildForm(): FormGroup<EmployeeFormControls> {
    const initial = this.data.mode === 'create' ? null : this.data.employee;
    const disableNonPhone = this.data.mode === 'edit-phone';

    return new FormGroup<EmployeeFormControls>({
      employeeId: new FormControl<number | null>(
        { value: initial?.employeeId ?? null, disabled: disableNonPhone },
        { validators: [Validators.required, Validators.min(1), integerValidator] },
      ),
      fullName: new FormControl<string>(
        { value: initial?.fullName ?? '', disabled: disableNonPhone },
        { nonNullable: true, validators: [Validators.required] },
      ),
      phone: new FormControl<string>(initial?.phone ?? '', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      position: new FormControl<string>(
        { value: initial?.position ?? '', disabled: disableNonPhone },
        { nonNullable: true, validators: [Validators.required] },
      ),
      status: new FormControl<EmployeeStatus>(
        { value: initial?.status ?? 'active', disabled: disableNonPhone },
        { nonNullable: true, validators: [Validators.required] },
      ),
      salary: new FormControl<number | null>(
        { value: initial?.salary ?? null, disabled: disableNonPhone },
        { validators: [Validators.required, Validators.min(0)] },
      ),
    });
  }
}
