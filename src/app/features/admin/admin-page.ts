import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { API_BASE_URL } from '../../core/config/api-base-url';
import { UserRole } from '../../core/models/auth';
import { UserRecordDto } from '../../core/models/auth-dto';
import { Session } from '../../core/services/session';
import { RoleBadge } from '../../shared/components/role-badge/role-badge';
import { PageHeaderMenu } from '../../shared/components/page-header-menu/page-header-menu';
import type { PageHeaderMenuItem } from '../../shared/components/page-header-menu/page-header-menu';
import { StatePanel } from '../../shared/components/state-panel/state-panel';

export interface AdminUserViewModel {
  readonly id: number;
  readonly employeeId: number;
  readonly username: string;
  readonly role: UserRole;
}

function isUserRole(value: unknown): value is UserRole {
  return value === 'hr' || value === 'employee';
}

function isUserRecord(item: unknown): item is UserRecordDto {
  if (typeof item !== 'object' || item === null) {
    return false;
  }

  const record = item as Record<string, unknown>;
  return (
    typeof record['id'] === 'number' &&
    typeof record['username'] === 'string' &&
    isUserRole(record['role']) &&
    typeof record['employeeId'] === 'number'
  );
}

function parseUsers(raw: unknown): AdminUserViewModel[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.filter(isUserRecord).map((user) => ({
    id: user.id,
    employeeId: user.employeeId,
    username: user.username,
    role: user.role,
  }));
}

@Component({
  selector: 'app-admin-page',
  imports: [
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    StatePanel,
    RoleBadge,
    PageHeaderMenu,
  ],
  templateUrl: './admin-page.html',
  styleUrl: './admin-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPage {
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected readonly displayedColumns: readonly string[] = ['employeeId', 'username', 'role'];

  protected readonly usersResource = httpResource<AdminUserViewModel[]>(
    () => `${this.apiBaseUrl}/users`,
    { defaultValue: [], parse: parseUsers },
  );

  protected readonly users = computed(() => this.usersResource.value());

  protected readonly headerMenuItems = computed<PageHeaderMenuItem[]>(() => [
    {
      type: 'link',
      icon: 'group',
      label: 'Сотрудники',
      routerLink: '/employees',
    },
    {
      type: 'stroked-button',
      icon: 'refresh',
      label: 'Обновить',
      action: () => this.usersResource.reload(),
      disabled: this.usersResource.isLoading(),
    },
    {
      type: 'stroked-button',
      icon: 'logout',
      label: 'Выйти',
      action: () => this.logout(),
    },
  ]);

  protected logout(): void {
    this.session.clear();
    void this.router.navigate(['/login']);
  }
}
