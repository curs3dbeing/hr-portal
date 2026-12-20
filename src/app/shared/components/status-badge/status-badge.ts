import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { EMPLOYEE_STATUS_LABELS, EmployeeStatus } from '../../../core/models/employee';

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadge {
  readonly status = input.required<EmployeeStatus>();

  protected readonly label = computed(() => EMPLOYEE_STATUS_LABELS[this.status()]);
}
