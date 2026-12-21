import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { Subject, finalize, switchMap, takeUntil } from 'rxjs';
import { AUDIT_ACTIONS, AuditEntry, AuditFilter, AuditService } from '@app/services/audit.service';

/** Registo de atividade das ações críticas, para Administrador e Gerente. */
@Component({
  selector: 'app-activity',
  templateUrl: './activity.component.html',
  styleUrls: ['./activity.component.scss']
})
export class ActivityComponent implements OnInit, OnDestroy {
  readonly actions = AUDIT_ACTIONS;
  readonly form = new FormGroup({
    from: new FormControl(''), to: new FormControl(''), user: new FormControl(''), action: new FormControl('')
  });
  entries: AuditEntry[] = [];
  total = 0;
  pageIndex = 0;
  pageSize = 20;
  loading = false;
  error = '';
  private reload = new Subject<void>();
  private destroyed = new Subject<void>();

  constructor(private audit: AuditService) {}

  ngOnInit(): void {
    this.reload.pipe(
      switchMap(() => {
        this.loading = true;
        this.error = '';
        const value = this.form.getRawValue();
        const filter: AuditFilter = { from: value.from ?? '', to: value.to ?? '', user: (value.user ?? '').trim(), action: value.action ?? '' };
        return this.audit.search(filter, this.pageIndex, this.pageSize).pipe(finalize(() => { this.loading = false; }));
      }),
      takeUntil(this.destroyed)
    ).subscribe({
      next: page => { this.entries = page.items; this.total = page.totalElements; },
      error: () => { this.error = 'Não foi possível carregar o registo de atividade.'; }
    });
    this.load();
  }

  ngOnDestroy(): void { this.destroyed.next(); this.destroyed.complete(); this.reload.complete(); }

  get invalidDates(): boolean {
    const { from, to } = this.form.getRawValue();
    return !!(from && to && from > to);
  }

  apply(): void { if (!this.invalidDates) { this.pageIndex = 0; this.load(); } }

  clear(): void { this.form.reset({ from: '', to: '', user: '', action: '' }); this.apply(); }

  page(event: PageEvent): void { this.pageIndex = event.pageIndex; this.pageSize = event.pageSize; this.load(); }

  /** Cor do selo: vermelho para cancelamentos e desativações, verde para conclusões e reativações. */
  tone(action: string): string {
    if (/CANCELED|DISABLED/.test(action)) return 'danger';
    if (/COMPLETED|ENABLED/.test(action)) return 'success';
    return 'info';
  }

  load(): void { this.reload.next(); }
}
