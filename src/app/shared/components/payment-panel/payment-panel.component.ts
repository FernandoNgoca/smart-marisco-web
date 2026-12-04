import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { MtzCurrencyPipe } from '@app/shared/components/mask/mtz-currency.pipe';
import { Payment } from '@app/shared/models/sale';
import { PaymentMethodOption, PaymentMethodService, paymentIcon } from '@app/services/payment-method.service';

/** Estado do painel: o pagamento a enviar, ou null enquanto faltar escolher a forma ou o valor entregue. */
export type PaymentState = Payment | null;

// Arredondamentos que o cliente costuma entregar; 50 só conta em totais pequenos.
const NOTES = [50, 100, 500, 1000];

/**
 * Forma de pagamento e troco, partilhado pela Nova venda e pela conclusão de pedidos.
 * Em numerário pede o valor entregue e mostra o troco; nos outros meios, uma referência opcional.
 */
@Component({
  selector: 'app-payment-panel',
  standalone: true,
  imports: [CommonModule, MtzCurrencyPipe],
  templateUrl: './payment-panel.component.html',
  styleUrls: ['./payment-panel.component.scss']
})
export class PaymentPanelComponent implements OnInit, OnChanges, OnDestroy {
  @Input() total = 0;
  @Input() disabled = false;
  @Output() paymentChange = new EventEmitter<PaymentState>();

  /** Formas ativas, pela ordem definida pelo Gerente em Configurações. */
  methods: PaymentMethodOption[] = [];
  loadError = false;
  method: PaymentMethodOption | null = null;
  received = '';
  reference = '';
  readonly icon = paymentIcon;
  private destroyed = new Subject<void>();

  constructor(private paymentMethods: PaymentMethodService) {}

  ngOnInit(): void {
    this.paymentMethods.list(true).pipe(takeUntil(this.destroyed)).subscribe({
      next: methods => { this.methods = methods; this.loadError = false; },
      error: () => { this.loadError = true; }
    });
  }

  ngOnDestroy(): void { this.destroyed.next(); this.destroyed.complete(); }

  /** Formas com troco são pagas em dinheiro: pedem o valor entregue. */
  get isCash(): boolean { return !!this.method?.requiresChange; }
  get asksReference(): boolean { return !!this.method && this.method.referenceMode !== 'NONE'; }
  get referenceRequired(): boolean { return this.method?.referenceMode === 'REQUIRED'; }

  /** Valor entregue em MT, ou null se o campo estiver vazio ou inválido. */
  get receivedValue(): number | null {
    const text = this.received.replace(/\s/g, '').replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
    return Number(text);
  }

  get change(): number | null {
    const value = this.receivedValue;
    return value === null ? null : Math.round((value - this.total) * 100) / 100;
  }

  /** "Exato" mais o total arredondado às notas habituais, para o caixa não ter de escrever. */
  get suggestions(): number[] {
    if (this.total <= 0) return [];
    const options = new Set<number>([Math.ceil(this.total * 100) / 100]);
    for (const note of NOTES) {
      if (note === 50 && this.total >= 100) continue;
      const rounded = Math.ceil(this.total / note) * note;
      if (rounded > this.total) options.add(rounded);
    }
    return [...options].sort((a, b) => a - b).slice(0, 4);
  }

  ngOnChanges(): void { this.emit(); }

  choose(method: PaymentMethodOption): void {
    if (this.disabled) return;
    this.method = method;
    if (!method.requiresChange) this.received = '';
    this.emit();
  }

  setReceived(value: number | string): void {
    this.received = typeof value === 'number' ? value.toFixed(2).replace('.', ',') : value;
    this.emit();
  }

  setReference(value: string): void {
    this.reference = value;
    this.emit();
  }

  /** Volta ao estado inicial depois de uma venda registada. */
  reset(): void {
    this.method = null;
    this.received = '';
    this.reference = '';
    this.emit();
  }

  private emit(): void {
    if (!this.method) { this.paymentChange.emit(null); return; }
    if (this.isCash) {
      const value = this.receivedValue;
      this.paymentChange.emit(value !== null && value >= this.total ? { paymentMethod: this.method.code, amountReceived: value } : null);
      return;
    }
    const reference = this.asksReference ? this.reference.trim() : '';
    if (this.referenceRequired && !reference) { this.paymentChange.emit(null); return; }
    this.paymentChange.emit({ paymentMethod: this.method.code, ...(reference ? { paymentReference: reference } : {}) });
  }
}
