import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { provideRouter } from '@angular/router';
import { createRussianPaginatorIntl } from './core/config/russian-paginator-intl';
import { mockLoginInterceptor } from './core/interceptors/mock-login-interceptor';
import { passwordHashInterceptor } from './core/interceptors/password-hash-interceptor';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([passwordHashInterceptor, mockLoginInterceptor])),
    { provide: MatPaginatorIntl, useFactory: createRussianPaginatorIntl },
  ],
};
