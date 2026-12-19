import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { Session } from '../../core/services/session';

@Component({
  selector: 'app-employees-page',
  imports: [MatButtonModule, RouterLink],
  templateUrl: './employees-page.html',
  styleUrl: './employees-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeesPage {
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected readonly user = this.session.user;

  protected logout(): void {
    this.session.clear();
    void this.router.navigate(['/login']);
  }
}
