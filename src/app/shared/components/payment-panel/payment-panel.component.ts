import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MtzCurrencyPipe } from '@app/shared/components/mask/mtz-currency.pipe';
import { PAYMENT_METHODS, Payment, PaymentMethod } from '@app/shared/models/sale';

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
export class PaymentPanelComponent implements OnChanges {
  @Input() total = 0;
  @Input() disabled = false;
  @Output() paymentChange = new EventEmitter<PaymentState>();

  readonly methods = PAYMENT_METHODS;
  method: PaymentMethod | null = null;
  received = '';
  reference = '';

  get isCash(): boolean { return this.method === PaymentMethod.CASH; }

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

  choose(method: PaymentMethod): void {
    if (this.disabled) return;
    this.method = method;
    if (method !== PaymentMethod.CASH) this.received = '';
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
      this.paymentChange.emit(value !== null && value >= this.total ? { paymentMethod: this.method, amountReceived: value } : null);
      return;
    }
    const reference = this.reference.trim();
    this.paymentChange.emit({ paymentMethod: this.method, ...(reference ? { paymentReference: reference } : {}) });
  }
}
