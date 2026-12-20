import { HttpHeaders, HttpParams, httpResource } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import {
  EmployeeSortField,
  EmployeeDto,
  EmployeesQueryDto,
  SortOrder,
} from '../../core/models/employee-dto';
import {
  EMPLOYEE_STATUS_OPTIONS,
  Employee,
  EmployeeRowViewModel,
  EmployeeStatus,
} from '../../core/models/employee';
import { Employees } from '../../core/services/employees';
import { Session } from '../../core/services/session';
import { AuthUser } from '../../core/models/auth';
import {
  ConfirmDialog,
  ConfirmDialogData,
} from '../../shared/components/confirm-dialog/confirm-dialog';
import { PageHeaderMenu } from '../../shared/components/page-header-menu/page-header-menu';
import type { PageHeaderMenuItem } from '../../shared/components/page-header-menu/page-header-menu';
import { StatePanel } from '../../shared/components/state-panel/state-panel';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import {
  EmployeeDialog,
  EmployeeDialogData,
} from './employee-dialog/employee-dialog';

const SALARY_MASK = '***';

const SALARY_FORMATTER = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 0,
});

function isEmployeeStatus(value: unknown): value is EmployeeStatus {
  return value === 'active' || value === 'vacation' || value === 'fired';
}

function isEmployeeDto(item: unknown): item is EmployeeDto {
  if (typeof item !== 'object' || item === null) {
    return false;
  }

  const record = item as Record<string, unknown>;
  return (
    typeof record['id'] === 'number' &&
    typeof record['employeeId'] === 'number' &&
    typeof record['fullName'] === 'string' &&
    typeof record['phone'] === 'string' &&
    typeof record['position'] === 'string' &&
    isEmployeeStatus(record['status']) &&
    typeof record['salary'] === 'number'
  );
}

function parseEmployees(raw: unknown): Employee[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.filter(isEmployeeDto).map((dto) => ({
    id: dto.id,
    employeeId: dto.employeeId,
    fullName: dto.fullName,
    phone: dto.phone,
    position: dto.position,
    status: dto.status,
    salary: dto.salary,
  }));
}

function isSortField(active: string): active is EmployeeSortField {
  return (
    active === 'employeeId' ||
    active === 'fullName' ||
    active === 'position' ||
    active === 'status' ||
    active === 'salary'
  );
}

@Component({
  selector: 'app-employees-page',
  imports: [
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressBarModule,
    StatePanel,
    StatusBadge,
    PageHeaderMenu,
  ],
  templateUrl: './employees-page.html',
  styleUrl: './employees-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeesPage {
  private readonly session = inject(Session);
  private readonly employees = inject(Employees);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  protected readonly user = this.session.user;
  protected readonly isHr = computed(() => this.user()?.role === 'hr');
  protected readonly statusOptions = EMPLOYEE_STATUS_OPTIONS;

  protected readonly headerMenuItems = computed<PageHeaderMenuItem[]>(() => {
    const items: PageHeaderMenuItem[] = [
      {
        type: 'stroked-button',
        icon: 'logout',
        label: 'Выйти',
        action: () => this.logout(),
      },
    ];

    if (this.isHr()) {
      items.unshift(
        {
          type: 'link',
          icon: 'admin_panel_settings',
          label: 'Админка',
          routerLink: '/admin',
        },
        {
          type: 'filled-button',
          icon: 'person_add',
          label: 'Добавить сотрудника',
          action: () => this.openCreateDialog(),
        },
      );
    }

    return items;
  });

  protected readonly pageSizeOptions: readonly number[] = [5, 10, 20];
  private readonly baseColumns: readonly string[] = [
    'employeeId',
    'fullName',
    'phone',
    'position',
    'status',
    'salary',
  ];

  protected readonly displayedColumns = computed<readonly string[]>(() => {
    const rows = this.rows();
    const hasActions = this.isHr() || rows.some((row) => row.canEditPhoneOnly);
    return hasActions ? [...this.baseColumns, 'actions'] : [...this.baseColumns];
  });

  protected readonly searchNameInput = signal('');
  protected readonly searchPositionInput = signal('');
  protected readonly statusFilter = signal<EmployeeStatus | 'all'>('all');
  protected readonly sortField = signal<EmployeeSortField | ''>('employeeId');
  protected readonly sortOrder = signal<SortOrder | ''>('asc');
  protected readonly pageSize = signal(10);

  private readonly debouncedSearchName = toSignal(
    toObservable(this.searchNameInput).pipe(debounceTime(500), distinctUntilChanged()),
    { initialValue: '' },
  );

  private readonly debouncedSearchPosition = toSignal(
    toObservable(this.searchPositionInput).pipe(debounceTime(500), distinctUntilChanged()),
    { initialValue: '' },
  );

  protected readonly pageIndex = linkedSignal({
    source: () => ({
      name: this.debouncedSearchName(),
      position: this.debouncedSearchPosition(),
      status: this.statusFilter(),
      sortField: this.sortField(),
      sortOrder: this.sortOrder(),
      pageSize: this.pageSize(),
    }),
    computation: () => 0,
  });

  protected readonly hasActiveFilters = computed(
    () =>
      this.searchNameInput().trim().length > 0 ||
      this.searchPositionInput().trim().length > 0 ||
      this.statusFilter() !== 'all',
  );

  protected readonly pinOwnRecordFirst = computed(() => {
    const user = this.user();
    return (
      user !== null &&
      this.debouncedSearchName().trim().length === 0 &&
      this.debouncedSearchPosition().trim().length === 0 &&
      this.statusFilter() === 'all' &&
      this.sortField() === '' &&
      this.sortOrder() === ''
    );
  });

  protected readonly ownEmployeeResource = httpResource<Employee[]>(
    () => {
      const user = this.user();
      if (!user || !this.pinOwnRecordFirst()) {
        return undefined;
      }

      return {
        url: this.employees.employeesUrl(),
        params: new HttpParams().set('employeeId', String(user.employeeId)),
      };
    },
    { defaultValue: [], parse: parseEmployees },
  );

  protected readonly pinnedActive = computed(
    () => this.pinOwnRecordFirst() && this.ownEmployeeResource.value().length > 0,
  );

  private readonly query = computed<EmployeesQueryDto>(() => {
    const user = this.user();
    const pageIndex = this.pageIndex();
    const pageSize = this.pageSize();
    const excluded = this.pinnedActive() && user ? user.employeeId : undefined;

    if (excluded !== undefined && pageIndex === 0) {
      return {
        offset: 0,
        limit: pageSize - 1,
        sortField: this.sortField(),
        sortOrder: this.sortOrder(),
        searchName: this.debouncedSearchName(),
        searchPosition: this.debouncedSearchPosition(),
        status: this.statusFilter(),
        excludeEmployeeId: excluded,
      };
    }

    return {
      offset:
        excluded !== undefined
          ? pageSize - 1 + (pageIndex - 1) * pageSize
          : pageIndex * pageSize,
      limit: pageSize,
      sortField: this.sortField(),
      sortOrder: this.sortOrder(),
      searchName: this.debouncedSearchName(),
      searchPosition: this.debouncedSearchPosition(),
      status: this.statusFilter(),
      excludeEmployeeId: excluded,
    };
  });

  protected readonly employeesResource = httpResource<Employee[]>(
    () => ({
      url: this.employees.employeesUrl(),
      params: this.employees.buildQueryParams(this.query()),
    }),
    { defaultValue: [], parse: parseEmployees },
  );

  protected readonly totalCount = linkedSignal<HttpHeaders | undefined, number>({
    source: this.employeesResource.headers,
    computation: (headers, previous) => {
      const headerValue = headers?.get('X-Total-Count');
      if (headerValue !== null && headerValue !== undefined) {
        const parsed = Number(headerValue);
        return Number.isFinite(parsed) ? parsed : (previous?.value ?? 0);
      }
      return previous?.value ?? 0;
    },
  });

  protected readonly hasLoadedOnce = linkedSignal<HttpHeaders | undefined, boolean>({
    source: this.employeesResource.headers,
    computation: (headers, previous) => Boolean(headers) || Boolean(previous?.value),
  });

  protected readonly rows = computed<EmployeeRowViewModel[]>(() => {
    const user = this.user();
    const isHr = this.isHr();

    const mapped = this.employeesResource.value().map((employee) =>
      this.toRow(employee, user, isHr),
    );

    const showPinned = this.pinnedActive() && this.pageIndex() === 0;
    const own = showPinned ? this.ownEmployeeResource.value()[0] : undefined;
    if (own) {
      return [this.toRow(own, user, isHr), ...mapped];
    }

    return mapped;
  });

  protected readonly paginatorLength = computed(
    () => this.totalCount() + (this.pinnedActive() ? 1 : 0),
  );

  private toRow(employee: Employee, user: AuthUser | null, isHr: boolean): EmployeeRowViewModel {
    const isOwnRecord = user !== null && employee.employeeId === user.employeeId;
    const canSeeSalary = isHr || isOwnRecord;

    return {
      ...employee,
      displaySalary: canSeeSalary ? SALARY_FORMATTER.format(employee.salary) : SALARY_MASK,
      isSalaryMasked: !canSeeSalary,
      isOwnRecord,
      canEditAll: isHr,
      canEditPhoneOnly: !isHr && isOwnRecord,
      canDelete: isHr,
    };
  }

  protected onSearchNameInput(event: Event): void {
    this.searchNameInput.set((event.target as HTMLInputElement).value);
  }

  protected onSearchPositionInput(event: Event): void {
    this.searchPositionInput.set((event.target as HTMLInputElement).value);
  }

  protected onSortChange(sort: Sort): void {
    if (!sort.direction || !isSortField(sort.active)) {
      this.sortField.set('');
      this.sortOrder.set('');
      return;
    }

    this.sortField.set(sort.active);
    this.sortOrder.set(sort.direction);
  }

  protected onPageChange(event: PageEvent): void {
    if (event.pageSize !== this.pageSize()) {
      this.pageSize.set(event.pageSize);
      return;
    }

    this.pageIndex.set(event.pageIndex);
  }

  protected resetFilters(): void {
    this.searchNameInput.set('');
    this.searchPositionInput.set('');
    this.statusFilter.set('all');
  }

  protected openCreateDialog(): void {
    this.openDialog({ mode: 'create' }, (created) => {
      this.snackBar.open(`Сотрудник «${created.fullName}» добавлен`, undefined, {
        duration: 3000,
      });
      this.employeesResource.reload();
      this.ownEmployeeResource.reload();
    });
  }

  protected openEditFullDialog(row: EmployeeRowViewModel): void {
    this.openDialog({ mode: 'edit-full', employee: this.extractEmployee(row) }, (updated) => {
      this.snackBar.open(`Данные сотрудника «${updated.fullName}» обновлены`, undefined, {
        duration: 3000,
      });
      this.employeesResource.reload();
      this.ownEmployeeResource.reload();
    });
  }

  protected openEditPhoneDialog(row: EmployeeRowViewModel): void {
    this.openDialog({ mode: 'edit-phone', employee: this.extractEmployee(row) }, () => {
      this.snackBar.open('Ваш номер телефона обновлён', undefined, { duration: 3000 });
      this.employeesResource.reload();
      this.ownEmployeeResource.reload();
    });
  }

  protected confirmDelete(row: EmployeeRowViewModel): void {
    const confirmData: ConfirmDialogData = {
      title: 'Удаление сотрудника',
      message: `Удалить запись «${row.fullName}» (табельный номер ${row.employeeId})? Это действие необратимо.`,
      confirmText: 'Удалить',
      cancelText: 'Отмена',
    };

    this.dialog
      .open(ConfirmDialog, { data: confirmData, width: '420px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((confirmed: boolean | undefined) => {
        if (!confirmed) {
          return;
        }

        const isLastItemOnPage = this.rows().length <= 1 && this.pageIndex() > 0;

        this.employees.delete(row.id).subscribe({
          next: () => {
            this.snackBar.open(`Сотрудник «${row.fullName}» удалён`, undefined, {
              duration: 3000,
            });

            if (isLastItemOnPage) {
              this.pageIndex.update((current) => Math.max(0, current - 1));
            } else {
              this.employeesResource.reload();
            }
            this.ownEmployeeResource.reload();
          },
          error: () => {
            this.snackBar.open('Не удалось удалить сотрудника. Проверьте сервер.', undefined, {
              duration: 4000,
            });
          },
        });
      });
  }

  protected logout(): void {
    this.session.clear();
    void this.router.navigate(['/login']);
  }

  private openDialog(
    data: EmployeeDialogData,
    onSaved: (employee: Employee) => void,
  ): void {
    this.dialog
      .open(EmployeeDialog, { data, maxWidth: '95vw', disableClose: true })
      .afterClosed()
      .subscribe((result: Employee | undefined) => {
        if (result) {
          onSaved(result);
        }
      });
  }

  private extractEmployee(row: EmployeeRowViewModel): Employee {
    return {
      id: row.id,
      employeeId: row.employeeId,
      fullName: row.fullName,
      phone: row.phone,
      position: row.position,
      status: row.status,
      salary: row.salary,
    };
  }
}
