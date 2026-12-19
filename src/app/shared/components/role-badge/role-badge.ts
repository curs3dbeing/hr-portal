import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { UserRole } from '../../../core/models/auth';

@Component({
  selector: 'app-role-badge',
  templateUrl: './role-badge.html',
  styleUrl: './role-badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoleBadge {
  readonly role = input.required<UserRole>();

  protected readonly label = computed(() =>
    this.role() === 'hr' ? 'HR-менеджер' : 'Сотрудник',
  );
}
