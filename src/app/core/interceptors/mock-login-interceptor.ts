import {
  HttpErrorResponse,
  HttpEvent,
  HttpInterceptorFn,
  HttpParams,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { filter, of, switchMap, throwError } from 'rxjs';
import { API_BASE_URL } from '../config/api-base-url';
import { LoginResponseDto, UserRecordDto } from '../models/auth-dto';
import { escapeRegExp } from '../../shared/utils/escape-reg-exp';

interface LoginPayload {
  readonly username: string;
  readonly password: string;
}

function isLoginRequest(req: HttpRequest<unknown>): req is HttpRequest<LoginPayload> {
  if (req.method !== 'POST') {
    return false;
  }
  const body = req.body;
  if (typeof body !== 'object' || body === null) {
    return false;
  }
  const record = body as Record<string, unknown>;
  return typeof record['username'] === 'string' && typeof record['password'] === 'string';
}

function isSamePath(req: HttpRequest<unknown>, path: string): boolean {
  return new URL(req.url, 'http://localhost').pathname === path;
}

export const mockLoginInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isSamePath(req, '/auth/login') || !isLoginRequest(req)) {
    return next(req);
  }

  const apiBaseUrl = inject(API_BASE_URL);
  const { username, password: hashedPassword } = req.body as LoginPayload;
  const trimmedUsername = username.trim();
  const params = new HttpParams().set(
    'username_like',
    `^${escapeRegExp(trimmedUsername)}$`,
  );

  const findUsersRequest = new HttpRequest<unknown>('GET', `${apiBaseUrl}/users`, {
    params,
  });

  return next(findUsersRequest).pipe(
    filter((event: HttpEvent<unknown>): event is HttpResponse<unknown> =>
      event instanceof HttpResponse,
    ),
    switchMap((response) => {
      const users = Array.isArray(response.body) ? (response.body as UserRecordDto[]) : [];
      const matchedUser = users.find(
        (user) => user.username.toLowerCase() === trimmedUsername.toLowerCase(),
      );

      if (!matchedUser || matchedUser.password !== hashedPassword) {
        return throwError(
          () =>
            new HttpErrorResponse({
              status: 401,
              statusText: 'Unauthorized',
              url: req.url,
            }),
        );
      }

      const responseBody: LoginResponseDto = {
        token: `mock-token-${matchedUser.id}`,
        user: {
          id: matchedUser.id,
          username: matchedUser.username,
          role: matchedUser.role,
          employeeId: matchedUser.employeeId,
        },
      };

      return of(
        new HttpResponse<LoginResponseDto>({
          status: 200,
          statusText: 'OK',
          url: req.url,
          body: responseBody,
        }),
      );
    }),
  );
};
