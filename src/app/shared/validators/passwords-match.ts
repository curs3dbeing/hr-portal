import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const PASSWORD_MISMATCH_ERROR = 'passwordMismatch';

export const passwordsMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const repeatPassword = group.get('repeatPassword')?.value;

  if (!password || !repeatPassword) {
    return null;
  }

  return password === repeatPassword ? null : { [PASSWORD_MISMATCH_ERROR]: true };
};
