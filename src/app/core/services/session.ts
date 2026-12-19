import { Injectable, computed, signal } from '@angular/core';
import { AuthSession } from '../models/auth';

const SESSION_STORAGE_KEY = 'hr-portal.session';

function isValidRole(value: unknown): value is AuthSession['user']['role'] {
  return value === 'hr' || value === 'employee';
}

function parseStoredSession(raw: string | null): AuthSession | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }

    const record = parsed as Record<string, unknown>;
    const user = record['user'];
    if (typeof record['token'] !== 'string' || typeof user !== 'object' || user === null) {
      return null;
    }

    const userRecord = user as Record<string, unknown>;
    if (
      typeof userRecord['id'] !== 'number' ||
      typeof userRecord['username'] !== 'string' ||
      !isValidRole(userRecord['role']) ||
      typeof userRecord['employeeId'] !== 'number'
    ) {
      return null;
    }

    return {
      token: record['token'],
      user: {
        id: userRecord['id'],
        username: userRecord['username'],
        role: userRecord['role'],
        employeeId: userRecord['employeeId'],
      },
    };
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class Session {
  private readonly sessionSignal = signal<AuthSession | null>(
    parseStoredSession(localStorage.getItem(SESSION_STORAGE_KEY)),
  );

  readonly user = computed(() => this.sessionSignal()?.user ?? null);
  readonly token = computed(() => this.sessionSignal()?.token ?? null);
  readonly isAuthenticated = computed(() => this.sessionSignal() !== null);

  start(session: AuthSession): void {
    this.sessionSignal.set(session);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }

  clear(): void {
    this.sessionSignal.set(null);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }
}
