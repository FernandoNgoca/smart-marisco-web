import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface AuditEntry {
  id: number;
  date: string;
  user: string | null;
  action: string;
  actionLabel: string;
  entityType: string;
  entityId: number | null;
  summary: string;
}

export interface AuditFilter { from: string; to: string; user: string; action: string; }

/** As ações que a API regista, pela ordem em que aparecem no filtro. */
export const AUDIT_ACTIONS: { value: string; label: string }[] = [
  { value: 'ORDER_COMPLETED', label: 'Pedido concluído' },
  { value: 'ORDER_CANCELED', label: 'Pedido cancelado' },
  { value: 'PRODUCT_PRICE', label: 'Preço alterado' },
  { value: 'PRODUCT_DISABLED', label: 'Produto desativado' },
  { value: 'CLIENT_DISABLED', label: 'Cliente desativado' },
  { value: 'USER_DISABLED', label: 'Utilizador desativado' },
  { value: 'USER_ENABLED', label: 'Utilizador reativado' },
  { value: 'USER_ROLES', label: 'Permissões alteradas' },
  { value: 'STOCK_ADJUSTED', label: 'Ajuste de stock' }
];

/** Registo de atividade: só leitura, para Administrador e Gerente. */
@Injectable({ providedIn: 'root' })
export class AuditService {
  private readonly url = `${environment.apiURL}api/audit/v1`;

  constructor(private http: HttpClient) {}

  search(filter: AuditFilter, page: number, size: number): Observable<{ items: AuditEntry[]; totalElements: number }> {
    let params = new HttpParams().set('page', page).set('size', size);
    for (const [key, value] of Object.entries(filter)) if (value) params = params.set(key, value);
    return this.http.get<{ items: AuditEntry[]; totalElements: number }>(this.url, { params });
  }

  forEntity(type: string, id: number): Observable<AuditEntry[]> {
    return this.http.get<AuditEntry[]>(`${this.url}/entity/${type}/${id}`);
  }
}
