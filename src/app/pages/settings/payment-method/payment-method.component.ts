import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject, finalize, takeUntil } from 'rxjs';
import { SnackbarService } from '@app/services/snackbar.service';
import { PaymentMethodOption, PaymentMethodService, ReferenceMode, paymentIcon } from '@app/services/payment-method.service';

/** Formas de pagamento da Nova venda e da conclusão de pedidos. Desativar em vez de apagar, para não perder o histórico. */
@Component({
  selector: 'app-payment-method',
  templateUrl: './payment-method.component.html',
  styleUrls: ['./payment-method.component.scss']
})
export class PaymentMethodComponent implements OnInit, OnDestroy {
  readonly referenceModes: { value: ReferenceMode; label: string }[] = [
    { value: 'NONE', label: 'Não pede' },
    { value: 'OPTIONAL', label: 'Opcional' },
    { value: 'REQUIRED', label: 'Obrigatória' }
  ];
  readonly icon = paymentIcon;
  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(60), Validators.pattern(/\S/)] }),
    requiresChange: new FormControl(false, { nonNullable: true }),
    referenceMode: new FormControl<ReferenceMode>('OPTIONAL', { nonNullable: true }),
    sortOrder: new FormControl<number | null>(null, [Validators.min(0), Validators.max(999)])
  });
  methods: PaymentMethodOption[] = [];
  editing: PaymentMethodOption | null = null;
  formOpen = false;
  loading = false;
  saving = false;
  busyId: number | null = null;
  error = '';
  saveError = '';
  private destroyed = new Subject<void>();

  constructor(private service: PaymentMethodService, private snackbar: SnackbarService) {}

  ngOnInit(): void {
    this.load();
    // Com troco é dinheiro: não há referência a pedir.
    this.form.controls.requiresChange.valueChanges.pipe(takeUntil(this.destroyed)).subscribe(change => {
      if (change) this.form.controls.referenceMode.setValue('NONE');
    });
  }

  ngOnDestroy(): void { this.destroyed.next(); this.destroyed.complete(); }

  load(): void {
    this.loading = true;
    this.error = '';
    this.service.list().pipe(takeUntil(this.destroyed), finalize(() => { this.loading = false; })).subscribe({
      next: methods => { this.methods = methods; },
      error: () => { this.error = 'Não foi possível carregar as formas de pagamento.'; }
    });
  }

  referenceLabel(mode: ReferenceMode): string { return this.referenceModes.find(m => m.value === mode)?.label ?? mode; }

  add(): void {
    this.editing = null;
    this.form.reset({ name: '', requiresChange: false, referenceMode: 'OPTIONAL', sortOrder: null });
    this.saveError = '';
    this.formOpen = true;
  }

  edit(method: PaymentMethodOption): void {
    this.editing = method;
    this.form.reset({ name: method.name, requiresChange: method.requiresChange, referenceMode: method.referenceMode, sortOrder: method.sortOrder });
    this.saveError = '';
    this.formOpen = true;
  }

  save(): void {
    if (this.form.invalid || this.saving) { this.form.markAllAsTouched(); return; }
    const value = this.form.getRawValue();
    const request = { name: value.name.trim(), requiresChange: value.requiresChange, referenceMode: value.referenceMode,
      sortOrder: value.sortOrder === null || (value.sortOrder as unknown) === '' ? null : Number(value.sortOrder) };
    this.saving = true;
    this.saveError = '';
    const call = this.editing ? this.service.update(this.editing.id, request) : this.service.create(request);
    call.pipe(takeUntil(this.destroyed), finalize(() => { this.saving = false; })).subscribe({
      next: () => { this.snackbar.success(this.editing ? 'Forma de pagamento atualizada.' : 'Forma de pagamento criada.'); this.formOpen = false; this.load(); },
      error: error => { this.saveError = error.error?.detail || error.error?.message || 'Não foi possível guardar.'; }
    });
  }

  toggle(method: PaymentMethodOption): void {
    if (this.busyId !== null) return;
    this.busyId = method.id;
    this.service.update(method.id, { name: method.name, requiresChange: method.requiresChange, referenceMode: method.referenceMode,
      sortOrder: method.sortOrder, active: !method.active })
      .pipe(takeUntil(this.destroyed), finalize(() => { this.busyId = null; })).subscribe({
        next: () => { this.snackbar.success(method.active ? `${method.name} desativada.` : `${method.name} reativada.`); this.load(); },
        error: error => { this.snackbar.error(error.error?.detail || error.error?.message || 'Não foi possível alterar o estado.'); }
      });
  }
}
