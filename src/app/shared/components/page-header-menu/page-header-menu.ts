import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink } from '@angular/router';

export type PageHeaderMenuItemType = 'link' | 'stroked-button' | 'filled-button';

export interface PageHeaderMenuItem {
  readonly type: PageHeaderMenuItemType;
  readonly icon: string;
  readonly label: string;
  readonly routerLink?: string;
  readonly action?: () => void;
  readonly disabled?: boolean;
}

const HANDSET_BREAKPOINTS = [Breakpoints.XSmall, Breakpoints.Small];

@Component({
  selector: 'app-page-header-menu',
  imports: [MatButtonModule, MatIconModule, MatMenuModule, RouterLink],
  templateUrl: './page-header-menu.html',
  styleUrl: './page-header-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderMenu {
  private readonly breakpointObserver = inject(BreakpointObserver);

  readonly items = input.required<PageHeaderMenuItem[]>();

  private readonly breakpointState = toSignal(
    this.breakpointObserver.observe(HANDSET_BREAKPOINTS).pipe(takeUntilDestroyed()),
    {
      initialValue: {
        matches: this.breakpointObserver.isMatched(HANDSET_BREAKPOINTS),
        breakpoints: {},
      },
    },
  );

  protected readonly isHandset = computed(() => this.breakpointState().matches);

  protected onItemClick(item: PageHeaderMenuItem): void {
    item.action?.();
  }
}
