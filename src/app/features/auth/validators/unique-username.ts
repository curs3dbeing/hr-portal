import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, timer } from 'rxjs';
import { Auth } from '../../../core/services/auth';

const CHECK_DELAY_MS = 300;

export function uniqueUsernameValidator(
  auth: Pick<Auth, 'isUsernameTaken'>,
): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const username = String(control.value ?? '').trim();

    if (!username) {
      return of(null);
    }

    return timer(CHECK_DELAY_MS).pipe(
      switchMap(() => auth.isUsernameTaken(username)),
      map((taken) => (taken ? { usernameTaken: true } : null)),
      catchError(() => of({ usernameCheckFailed: true })),
    );
  };
}
