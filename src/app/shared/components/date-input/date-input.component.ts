import { Component, EventEmitter, Input, Output, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { PT_DATE_PROVIDERS } from '@app/shared/i18n/pt-date-adapter';

/** Campo de data em dd/mm/aaaa com calendário; o valor continua a ser 'aaaa-mm-dd', como no input nativo. */
@Component({
  selector: 'app-date-input',
  standalone: true,
  imports: [MatDatepickerModule],
  providers: [
    ...PT_DATE_PROVIDERS,
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateInputComponent), multi: true }
  ],
  template: `
    <input [matDatepicker]="picker" [value]="date" [min]="minDate" [max]="maxDate" [disabled]="disabled"
      placeholder="dd/mm/aaaa" inputmode="numeric" autocomplete="off" [attr.aria-label]="label || null"
      (dateChange)="select($event.value)" (blur)="onTouched()">
    <mat-datepicker-toggle [for]="picker" [disabled]="disabled"></mat-datepicker-toggle>
    <mat-datepicker #picker></mat-datepicker>`,
  styles: [`
    :host { display: inline-flex; align-items: center; box-sizing: border-box; height: var(--date-input-height, 40px);
      min-width: 150px; padding-left: 10px; border: 1px solid var(--app-input-outline, var(--app-border)); border-radius: 8px;
      background: var(--app-surface); color: var(--app-text); font-size: var(--date-input-font-size, 14px); font-weight: 400; }
    :host(:focus-within) { border-color: var(--app-primary); box-shadow: 0 0 0 3px var(--app-primary-soft); }
    input { flex: 1; min-width: 0; width: 11ch; border: 0; outline: 0; background: transparent; color: inherit; font: inherit; }
    input::placeholder { color: var(--app-muted); }
    :host ::ng-deep .mat-datepicker-toggle .mat-icon-button { width: 34px; height: 34px; line-height: 34px; color: var(--app-muted); }
    :host ::ng-deep .mat-datepicker-toggle .mat-icon-button .mat-datepicker-toggle-default-icon { width: 20px; }
  `]
})
export class DateInputComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() set min(value: string | null | undefined) { this.minDate = toDate(value); }
  @Input() set max(value: string | null | undefined) { this.maxDate = toDate(value); }
  @Input() set value(value: string | null | undefined) { this.date = toDate(value); }
  @Output() valueChange = new EventEmitter<string>();

  date: Date | null = null;
  minDate: Date | null = null;
  maxDate: Date | null = null;
  disabled = false;
  private onChange: (value: string) => void = () => {};
  onTouched: () => void = () => {};

  select(date: Date | null): void {
    this.date = date;
    const value = toIso(date);
    this.onChange(value);
    this.valueChange.emit(value);
  }

  writeValue(value: string | null): void { this.date = toDate(value); }
  registerOnChange(fn: (value: string) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void { this.disabled = disabled; }
}

function toDate(value: string | null | undefined): Date | null {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
}

function toIso(date: Date | null): string {
  if (!date || isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
