export type UserRole = 'hr' | 'employee';

export interface AuthUser {
  readonly id: number;
  readonly username: string;
  readonly role: UserRole;
  readonly employeeId: number;
}

export interface AuthSession {
  readonly token: string;
  readonly user: AuthUser;
}
