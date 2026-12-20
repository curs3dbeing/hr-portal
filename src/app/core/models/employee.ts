export type EmployeeStatus = 'active' | 'vacation' | 'fired';

export interface Employee {
  readonly id: number;
  readonly employeeId: number;
  readonly fullName: string;
  readonly phone: string;
  readonly position: string;
  readonly status: EmployeeStatus;
  readonly salary: number;
}

export interface EmployeeRowViewModel {
  readonly id: number;
  readonly employeeId: number;
  readonly fullName: string;
  readonly phone: string;
  readonly position: string;
  readonly status: EmployeeStatus;
  readonly salary: number;
  readonly displaySalary: string;
  readonly isSalaryMasked: boolean;
  readonly isOwnRecord: boolean;
  readonly canEditAll: boolean;
  readonly canEditPhoneOnly: boolean;
  readonly canDelete: boolean;
}

export const EMPLOYEE_STATUS_LABELS: Readonly<Record<EmployeeStatus, string>> = {
  active: 'Активен',
  vacation: 'В отпуске',
  fired: 'Уволен',
};

export const EMPLOYEE_STATUS_OPTIONS: ReadonlyArray<{
  readonly value: EmployeeStatus;
  readonly label: string;
}> = [
  { value: 'active', label: 'Активен' },
  { value: 'vacation', label: 'В отпуске' },
  { value: 'fired', label: 'Уволен' },
];
