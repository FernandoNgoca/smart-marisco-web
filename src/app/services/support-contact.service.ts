import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

/** Contactos mostrados no Suporte; campos vazios quando ainda não foram definidos. */
export interface SupportContact {
  email: string;
  whatsapp: string;
  hours: string;
}

@Injectable({ providedIn: 'root' })
export class SupportContactService {
  private readonly url = `${environment.apiURL}api/settings/v1/support`;

  constructor(private http: HttpClient) {}

  get(): Observable<SupportContact> { return this.http.get<SupportContact>(this.url); }

  /** Só o Administrador pode alterar (a API recusa os outros perfis). */
  update(contact: SupportContact): Observable<SupportContact> { return this.http.put<SupportContact>(this.url, contact); }
}
