import { UserRole } from './auth';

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
