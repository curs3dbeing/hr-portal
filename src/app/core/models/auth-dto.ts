import { UserRole, AuthUser } from './auth';

export interface RegisterUserRequestDto {
  readonly username: string;
  readonly password: string;
  readonly role: UserRole;
  readonly employeeId: number;
}

export interface UserRecordDto {
  readonly id: number;
  readonly username: string;
  readonly password: string;
  readonly role: UserRole;
  readonly employeeId: number;
}

export interface LoginRequestDto {
  readonly username: string;
  readonly password: string;
}

export interface LoginResponseDto {
  readonly token: string;
  readonly user: AuthUser;
}
