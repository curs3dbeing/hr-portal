import { EmployeeStatus } from './employee';

export interface EmployeeDto {
  readonly id: number;
  readonly employeeId: number;
  readonly fullName: string;
  readonly phone: string;
  readonly position: string;
  readonly status: EmployeeStatus;
  readonly salary: number;
}

export interface CreateEmployeeRequestDto {
  readonly employeeId: number;
  readonly fullName: string;
  readonly phone: string;
  readonly position: string;
  readonly status: EmployeeStatus;
  readonly salary: number;
}

export type UpdateEmployeeRequestDto = CreateEmployeeRequestDto;

export interface UpdateEmployeePhoneRequestDto {
  readonly phone: string;
}

export type EmployeeSortField = 'employeeId' | 'fullName' | 'position' | 'status' | 'salary';
export type SortOrder = 'asc' | 'desc';

export interface EmployeesQueryDto {
  readonly offset: number;
  readonly limit: number;
  readonly sortField: EmployeeSortField | '';
  readonly sortOrder: SortOrder | '';
  readonly searchName: string;
  readonly searchPosition: string;
  readonly status: EmployeeStatus | 'all';
  readonly excludeEmployeeId?: number;
}
