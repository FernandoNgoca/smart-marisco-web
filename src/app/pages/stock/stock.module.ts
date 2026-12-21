import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StockRoutingModule } from './stock-routing.module';
import { StockComponent } from './stock.component';
import { StockListComponent } from './stock-list/stock-list.component';
import { SharedModule } from '@app/shared/shared.module';
import { StockMaterialModule } from '@app/shared/materials/stock-mat.module';
import { StockStatusPipe } from '@app/shared/pipes/stock-status.pipe';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { DateInputComponent } from '@app/shared/components/date-input/date-input.component';
// Declarado aqui e não no SharedModule: só o Stock o usa e o calendário não entra no carregamento inicial.
import { StockDialogComponent } from '@app/shared/dialog/stock/stock-dialog/stock-dialog.component';
import { PT_PAGINATOR_PROVIDER } from '@app/shared/i18n/pt-paginator-intl';


@NgModule({
  providers: [PT_PAGINATOR_PROVIDER],
  declarations: [
    StockComponent,
    StockListComponent,
    StockStatusPipe,
    StockDialogComponent
  ],
  imports: [
    CommonModule,
    StockRoutingModule,
    SharedModule,
    StockMaterialModule,
    ReactiveFormsModule,
    MatSelectModule,
    DateInputComponent
  ]
})
export class StockModule { }
