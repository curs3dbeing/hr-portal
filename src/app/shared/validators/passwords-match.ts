import { AbstractControl, FormGroupDirective, NgForm, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';

export const PASSWORD_MISMATCH_ERROR = 'passwordMismatch';

export const passwordsMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const repeatPassword = group.get('repeatPassword')?.value;

  if (!password || !repeatPassword) {
    return null;
  }

  return password === repeatPassword ? null : { [PASSWORD_MISMATCH_ERROR]: true };
};

export class PasswordMismatchErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: AbstractControl | null, form: FormGroupDirective | NgForm | null): boolean {
    if (!control) {
      return false;
    }

    const isInteracted = control.dirty || control.touched || !!form?.submitted;
    return isInteracted && (control.invalid || !!control.parent?.hasError(PASSWORD_MISMATCH_ERROR));
  }
}
