import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MtzCurrencyPipe } from '@app/shared/components/mask/mtz-currency.pipe';
import { PaymentPanelComponent, PaymentState } from '@app/shared/components/payment-panel/payment-panel.component';
import { Payment, Sale } from '@app/shared/models/sale';

/** Concluir um pedido é quando o cliente paga: pede a forma de pagamento e devolve-a a quem abriu o diálogo. */
@Component({
  selector: 'app-complete-order',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MtzCurrencyPipe, PaymentPanelComponent],
  template: `
    <h2 mat-dialog-title class="dialog-title">
      <i class="fa-solid fa-check" aria-hidden="true"></i> Concluir pedido #{{ data.sale.id }}
    </h2>
    <mat-dialog-content>
      <div class="summary">
        <span>{{ client }}</span>
        <strong>{{ data.sale.totalValue | mtzCurrency }}</strong>
      </div>
      <p class="note">O stock é verificado e descontado agora.</p>
      <app-payment-panel [total]="data.sale.totalValue" (paymentChange)="payment = $event"></app-payment-panel>
    </mat-dialog-content>
    <mat-dialog-actions class="app-action-row" align="end">
      <button mat-button type="button" class="app-button btn-cancel" mat-dialog-close>Voltar</button>
      <button mat-raised-button type="button" class="app-button btn-save" [disabled]="!payment" (click)="confirm()">
        <i class="fa-solid fa-check" aria-hidden="true"></i> Concluir e receber
      </button>
    </mat-dialog-actions>`,
  styleUrls: ['./complete-order.component.scss']
})
export class CompleteOrderComponent {
  payment: PaymentState = null;

  constructor(
    private dialogRef: MatDialogRef<CompleteOrderComponent, Payment>,
    @Inject(MAT_DIALOG_DATA) public data: { sale: Sale }
  ) {}

  get client(): string {
    const client = this.data.sale.client;
    return client ? `${client.firstName ?? ''} ${client.lastName ?? ''}`.trim() : 'Cliente';
  }

  confirm(): void {
    if (this.payment) this.dialogRef.close(this.payment);
  }
}
