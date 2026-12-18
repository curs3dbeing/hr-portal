import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import {Observable, catchError, map, of} from 'rxjs';
import { Auth } from '../../../core/services/auth';

export function uniqueUsernameValidator(
  auth: Pick<Auth, 'isUsernameTaken'>,
): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const username = String(control.value ?? '').trim();

    if (!username) {
      return of(null);
    }

    return auth.isUsernameTaken(username).pipe(
      map((taken) => (taken ? { usernameTaken: true } : null)),
      catchError(() => of({ usernameCheckFailed: true })),
    );
  };
}
