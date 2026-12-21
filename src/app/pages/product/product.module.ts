import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProductRoutingModule } from './product-routing.module';
import { ProductComponent } from './product.component';
import { ProductListComponent } from './product-list/product-list.component';
import { ProductMaterialModule } from '@app/shared/materials/product-mat.module';
import { SharedModule } from '@app/shared/shared.module';
import { MtzCurrencyPipe } from '@app/shared/components/mask/mtz-currency.pipe';
import { PT_PAGINATOR_PROVIDER } from '@app/shared/i18n/pt-paginator-intl';


@NgModule({
  providers: [PT_PAGINATOR_PROVIDER],
  declarations: [
    ProductComponent,
    ProductListComponent
  ],
  imports: [
    CommonModule,
    ProductRoutingModule,
    SharedModule,
    ProductMaterialModule,
    MtzCurrencyPipe
  ]
})
export class ProductModule { }
