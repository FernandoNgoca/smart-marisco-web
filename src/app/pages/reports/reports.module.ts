import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule } from '@angular/material/paginator';
import { ReportsComponent } from './reports.component';
import { ResponsiveTableDirective } from '@app/shared/directives/responsive-table.directive';
import { DateInputComponent } from '@app/shared/components/date-input/date-input.component';
import { PT_PAGINATOR_PROVIDER } from '@app/shared/i18n/pt-paginator-intl';
@NgModule({providers:[PT_PAGINATOR_PROVIDER],declarations:[ReportsComponent],imports:[ResponsiveTableDirective,DateInputComponent,CommonModule,ReactiveFormsModule,MatFormFieldModule,MatInputModule,MatSelectModule,MatButtonModule,MatPaginatorModule,RouterModule.forChild([{path:'',component:ReportsComponent}])]})
export class ReportsModule {}
