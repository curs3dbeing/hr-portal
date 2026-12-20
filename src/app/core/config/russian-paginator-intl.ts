import { MatPaginatorIntl } from '@angular/material/paginator';

export function createRussianPaginatorIntl(): MatPaginatorIntl {
  const intl = new MatPaginatorIntl();
  intl.itemsPerPageLabel = 'На странице:';
  intl.nextPageLabel = 'Следующая страница';
  intl.previousPageLabel = 'Предыдущая страница';
  intl.firstPageLabel = 'Первая страница';
  intl.lastPageLabel = 'Последняя страница';
  intl.getRangeLabel = (page: number, pageSize: number, length: number): string => {
    if (length === 0 || pageSize === 0) {
      return `0 из ${length}`;
    }

    const total = Math.max(length, 0);
    const startIndex = page * pageSize;
    const endIndex =
      startIndex < total ? Math.min(startIndex + pageSize, total) : startIndex + pageSize;
    return `${startIndex + 1} – ${endIndex} из ${total}`;
  };
  return intl;
}
