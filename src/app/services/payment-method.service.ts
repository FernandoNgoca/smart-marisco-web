import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export type ReferenceMode = 'NONE' | 'OPTIONAL' | 'REQUIRED';

/** Forma de pagamento configurada pelo Gerente; o código é fixo e é o que a venda guarda. */
export interface PaymentMethodOption {
  id: number;
  code: string;
  name: string;
  requiresChange: boolean;
  referenceMode: ReferenceMode;
  sortOrder: number;
  active: boolean;
}

export interface PaymentMethodRequest {
  name: string;
  requiresChange: boolean;
  referenceMode: ReferenceMode;
  sortOrder: number | null;
  active?: boolean;
}

/** Ícone pelo tipo de pagamento, para a Nova venda ficar fácil de ler. */
export function paymentIcon(method: Pick<PaymentMethodOption, 'name' | 'requiresChange'>): string {
  const name = method.name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  if (method.requiresChange) return 'fa-money-bill-wave';
  if (/pesa|mola|mkesh|movel|mobile|carteira/.test(name)) return 'fa-mobile-screen';
  if (/cart|pos|visa|debito|credito/.test(name)) return 'fa-credit-card';
  if (/transf|banco|bank|deposit/.test(name)) return 'fa-building-columns';
  if (/cheque/.test(name)) return 'fa-money-check';
  return 'fa-wallet';
}

@Injectable({ providedIn: 'root' })
export class PaymentMethodService {
  private readonly url = `${environment.apiURL}api/paymentMethod/v1`;

  constructor(private http: HttpClient) {}

  list(activeOnly = false): Observable<PaymentMethodOption[]> {
    return this.http.get<PaymentMethodOption[]>(this.url, { params: new HttpParams().set('active', activeOnly) });
  }

  create(request: PaymentMethodRequest): Observable<PaymentMethodOption> { return this.http.post<PaymentMethodOption>(this.url, request); }

  update(id: number, request: PaymentMethodRequest): Observable<PaymentMethodOption> { return this.http.put<PaymentMethodOption>(`${this.url}/${id}`, request); }
}
