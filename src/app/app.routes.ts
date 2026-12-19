import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';
import { roleGuard } from './core/guards/role-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'employees' },
  {
    path: 'register',
    title: 'Регистрация — HR-портал',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/register/register-page').then((m) => m.RegisterPage),
  },
  {
    path: 'login',
    title: 'Вход — HR-портал',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login-page').then((m) => m.LoginPage),
  },
  {
    path: 'employees',
    title: 'Сотрудники — HR-портал',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/employees/employees-page').then((m) => m.EmployeesPage),
  },
  {
    path: 'admin',
    title: 'Панель администратора — HR-портал',
    canActivate: [authGuard, roleGuard('hr')],
    loadComponent: () => import('./features/admin/admin-page').then((m) => m.AdminPage),
  },
  { path: '**', redirectTo: 'employees' },
];
