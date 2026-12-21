import { Component, Inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Subject, takeUntil } from 'rxjs';
import { SnackbarService } from '@app/services/snackbar.service';
import { StockMovementService } from '@app/services/stockMovement.service';
import { Stock } from '@app/shared/models/stock';
import { ADJUSTMENT_REASONS, AdjustmentReason, StockMovement } from '@app/shared/models/stockMovement';
import { MAX_QUANTITY, QUANTITY_MESSAGE, quantityValidator } from '@app/shared/validators/quantity.validator';

export interface AdjustmentDialogData { stock: Stock; }

const MAX_NOTE = 200;

/** Contagem pode ser zero (produto acabou); o resto segue as regras de quantidade da API. */
function countValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (value === 0 || value === '0') return null;
  return quantityValidator(control);
}

/** Quebras, perdas, consumo interno e acertos de contagem: saídas manuais sempre com motivo. */
@Component({
  selector: 'app-add-stock-adjustment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  templateUrl: './add-stock-adjustment.component.html',
  styleUrls: ['./add-stock-adjustment.component.scss']
})
export class AddStockAdjustmentComponent implements OnDestroy {
  readonly reasons = ADJUSTMENT_REASONS;
  readonly maxNote = MAX_NOTE;
  readonly maxQuantity = MAX_QUANTITY;
  readonly quantityMessage = QUANTITY_MESSAGE;
  readonly form = new FormGroup({
    reason: new FormControl<AdjustmentReason | null>(null, Validators.required),
    quantity: new FormControl<number | null>(null),
    countedQuantity: new FormControl<number | null>(null),
    note: new FormControl('', Validators.maxLength(MAX_NOTE))
  });
  isLoading = false;
  saveError = '';
  private format = new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 3 });
  private destroyed = new Subject<void>();

  constructor(
    private dialogRef: MatDialogRef<AddStockAdjustmentComponent, StockMovement>,
    private stockMovementService: StockMovementService,
    private snackbar: SnackbarService,
    @Inject(MAT_DIALOG_DATA) public data: AdjustmentDialogData
  ) {
    this.form.controls.reason.valueChanges.pipe(takeUntil(this.destroyed)).subscribe(reason => {
      const { quantity, countedQuantity } = this.form.controls;
      const count = reason === AdjustmentReason.COUNT;
      quantity.setValidators(count ? null : [quantityValidator, control => this.withinStock(control)]);
      countedQuantity.setValidators(count ? [Validators.required, countValidator] : null);
      quantity.updateValueAndValidity();
      countedQuantity.updateValueAndValidity();
      this.saveError = '';
    });
  }

  ngOnDestroy(): void { this.destroyed.next(); this.destroyed.complete(); }

  get current(): number { return Number(this.data.stock.quantity ?? 0); }
  get unit(): string { return this.data.stock.product?.unit?.symbol ?? ''; }
  get isCount(): boolean { return this.form.controls.reason.value === AdjustmentReason.COUNT; }
  get hint(): string { return this.reasons.find(r => r.value === this.form.controls.reason.value)?.hint ?? ''; }
  get noteLength(): number { return (this.form.controls.note.value ?? '').length; }

  /** Diferença entre o contado e o stock atual, arredondada às 3 casas da API. */
  get difference(): number | null {
    const counted = this.form.controls.countedQuantity;
    if (!this.isCount || counted.invalid || counted.value === null) return null;
    return Math.round((Number(counted.value) - this.current) * 1000) / 1000;
  }

  /** Stock que fica depois do ajuste, para o gerente confirmar antes de guardar. */
  get resulting(): number | null {
    if (this.isCount) return this.difference === null ? null : Number(this.form.controls.countedQuantity.value);
    const quantity = this.form.controls.quantity;
    return quantity.invalid || quantity.value === null ? null : Math.round((this.current - Number(quantity.value)) * 1000) / 1000;
  }

  fmt(value: number): string { return this.format.format(value); }

  save(): void {
    if (this.form.invalid || this.isLoading) { this.form.markAllAsTouched(); return; }
    if (this.isCount && this.difference === 0) { this.saveError = 'A contagem é igual ao stock atual; não há nada a acertar.'; return; }
    const { reason, quantity, countedQuantity, note } = this.form.getRawValue();
    this.isLoading = true;
    this.saveError = '';
    this.dialogRef.disableClose = true;
    this.stockMovementService.adjust({
      stockId: this.data.stock.id!,
      reason: reason!,
      quantity: this.isCount ? undefined : Number(quantity),
      countedQuantity: this.isCount ? Number(countedQuantity) : undefined,
      note: (note ?? '').trim() || undefined
    }).pipe(takeUntil(this.destroyed)).subscribe({
      next: movement => {
        this.snackbar.success('Ajuste de stock registado.');
        this.dialogRef.close(movement);
      },
      error: error => {
        this.isLoading = false;
        this.dialogRef.disableClose = false;
        this.saveError = error.error?.detail || error.error?.message || 'Não foi possível registar o ajuste.';
      }
    });
  }

  cancel(): void { this.dialogRef.close(); }

  private withinStock(control: AbstractControl): ValidationErrors | null {
    return Number(control.value) > this.current ? { aboveStock: true } : null;
  }
}
