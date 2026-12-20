import { HttpRequest, HttpInterceptorFn } from '@angular/common/http';
import { from, switchMap } from 'rxjs';
import { sha256Hex } from '../crypto/sha-256';

const PASSWORD_AUTH_PATHS: ReadonlySet<string> = new Set(['/users', '/auth/login']);

interface PasswordAuthPayload {
  readonly password: string;
  readonly [key: string]: unknown;
}

function isPasswordAuthRequest(req: HttpRequest<unknown>): boolean {
  if (req.method !== 'POST') {
    return false;
  }
  return PASSWORD_AUTH_PATHS.has(new URL(req.url, 'http://localhost').pathname);
}

function hasPassword(body: unknown): body is PasswordAuthPayload {
  return (
    typeof body === 'object' &&
    body !== null &&
    typeof (body as Record<string, unknown>)['password'] === 'string'
  );
}

export const passwordHashInterceptor: HttpInterceptorFn = (req, next) => {
  const body = req.body;
  if (!isPasswordAuthRequest(req) || !hasPassword(body)) {
    return next(req);
  }

  return from(sha256Hex(body.password)).pipe(
    switchMap((password) => next(req.clone({ body: { ...body, password } }))),
  );
};
