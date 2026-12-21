import { Injectable, Provider } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';

// Textos da paginação em português. Fornecido em cada módulo com tabelas (e não no AppModule)
// para a paginação não entrar no carregamento inicial.
@Injectable()
export class PtPaginatorIntl extends MatPaginatorIntl {
  override itemsPerPageLabel = 'Linhas por página:';
  override nextPageLabel = 'Página seguinte';
  override previousPageLabel = 'Página anterior';
  override firstPageLabel = 'Primeira página';
  override lastPageLabel = 'Última página';

  override getRangeLabel = (page: number, size: number, total: number): string =>
    total === 0 || size === 0 ? `0 de ${total}` : `${page * size + 1}–${Math.min((page + 1) * size, total)} de ${total}`;
}

export const PT_PAGINATOR_PROVIDER: Provider = { provide: MatPaginatorIntl, useClass: PtPaginatorIntl };
