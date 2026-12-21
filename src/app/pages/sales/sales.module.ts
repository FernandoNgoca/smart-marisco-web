import { ReceiptComponent } from './receipt/receipt.component';
import { HistoryFiltersComponent } from './history-filters/history-filters.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SalesRoutingModule } from './sales-routing.module';
import { SalesComponent } from './sales.component';
import { SaleComponent } from './sale/sale.component';
import { SalesOrderComponent } from './sales-order/sales-order.component';
import { SalesMaterialModule } from '@app/shared/materials/sales-mat.module';
import { SharedModule } from '@app/shared/shared.module';
import { SalesHistoryComponent } from './sales-history/sales-history.component';
import { OrderHistoryComponent } from './order-history/order-history.component';
import { DateInputComponent } from '@app/shared/components/date-input/date-input.component';
import { PT_PAGINATOR_PROVIDER } from '@app/shared/i18n/pt-paginator-intl';
import { PaymentPanelComponent } from '@app/shared/components/payment-panel/payment-panel.component';


@NgModule({
  providers: [PT_PAGINATOR_PROVIDER],
  declarations: [
    HistoryFiltersComponent,
    ReceiptComponent,
    SalesComponent,
    SaleComponent,
    SalesOrderComponent,
    SalesHistoryComponent,
    OrderHistoryComponent
  ],
  imports: [
    CommonModule,
    SalesRoutingModule,
    SalesMaterialModule,
    SharedModule,
    DateInputComponent,
    PaymentPanelComponent,
  ]
})
export class SalesModule { }
