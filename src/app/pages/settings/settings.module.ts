import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsRoutingModule } from './settings-routing.module';
import { SettingsComponent } from './settings.component';
import { CategoryComponent } from './category/category.component';
import { SpeciesComponent } from './species/species.component';
import { SharedModule } from '@app/shared/shared.module';
import { SettingsMaterialModule } from '@app/shared/materials/settings-mat.module';
import { UnitComponent } from './unit/unit.component';
import { PaymentMethodComponent } from './payment-method/payment-method.component';
import { ReactiveFormsModule } from '@angular/forms';
import { PT_PAGINATOR_PROVIDER } from '@app/shared/i18n/pt-paginator-intl';

@NgModule({
  providers: [PT_PAGINATOR_PROVIDER],
  declarations: [
    SettingsComponent,
    CategoryComponent,
    SpeciesComponent,
    UnitComponent,
    PaymentMethodComponent
  ],
  imports: [
    CommonModule,
    SettingsMaterialModule,
    SettingsRoutingModule,
    SharedModule,
    ReactiveFormsModule,
  ]
})
export class SettingsModule { }
