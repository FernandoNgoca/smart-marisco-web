import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

/** Dados da empresa para o recibo, os relatórios e os ecrãs; logo vazio usa o logótipo original. */
export interface Company {
  name: string;
  nuit: string;
  address: string;
  phone: string;
  email: string;
  receiptFooter: string;
  logo: string;
}

export const DEFAULT_COMPANY: Company = {
  name: 'Mariscos do Índico', nuit: '', address: '', phone: '', email: '', receiptFooter: 'Obrigado pela preferência.', logo: ''
};

/** Logótipo a mostrar: o carregado pelo Administrador ou o original (URL absoluto, para a janela de impressão). */
export function companyLogo(company: Company): string {
  return company.logo || new URL('assets/log.png', document.baseURI).href;
}

/** Carrega os dados uma vez ao arrancar (o pedido é público, serve também o login) e partilha-os. */
@Injectable({ providedIn: 'root' })
export class CompanyService {
  private readonly url = `${environment.apiURL}api/settings/v1/company`;
  private readonly company = new BehaviorSubject<Company>(DEFAULT_COMPANY);
  readonly company$ = this.company.asObservable();

  constructor(private http: HttpClient) { this.refresh(); }

  get current(): Company { return this.company.value; }

  refresh(): void {
    this.http.get<Company>(this.url).subscribe({ next: company => this.company.next(company), error: () => {} });
  }

  /** Só o Administrador (a API recusa os outros perfis). */
  update(company: Company): Observable<Company> {
    return this.http.put<Company>(this.url, company).pipe(tap(saved => this.company.next(saved)));
  }
}
