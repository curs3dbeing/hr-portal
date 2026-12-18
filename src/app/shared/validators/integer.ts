import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const integerValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value: unknown = control.value;

  if (value === null || value === undefined || value === '') {
    return null;
  }

  return typeof value === 'number' && Number.isInteger(value) ? null : { integer: true };
};
