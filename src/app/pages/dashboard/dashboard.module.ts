import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DashboardRoutingModule } from './dashboard-routing.module';
import { DashboardComponent } from './dashboard.component';
import { SharedModule } from '@app/shared/shared.module';
import { DashboardMaterialModule } from '@app/shared/materials/dashboard-mat.module';
import { DashboardListComponent } from './dashboard-list/dashboard-list.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { DateInputComponent } from '@app/shared/components/date-input/date-input.component';


@NgModule({
  declarations: [
    DashboardComponent,
    DashboardListComponent,
  ],
  imports: [
    CommonModule,
    DashboardRoutingModule,
    DashboardMaterialModule,
    SharedModule,
    DateInputComponent,
    NgxChartsModule
    
  ]
})
export class DashboardModule { }
