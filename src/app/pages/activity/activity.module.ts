import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule } from '@angular/material/paginator';
import { SharedModule } from '@app/shared/shared.module';
import { DateInputComponent } from '@app/shared/components/date-input/date-input.component';
import { PT_PAGINATOR_PROVIDER } from '@app/shared/i18n/pt-paginator-intl';
import { ActivityComponent } from './activity.component';

@NgModule({
  providers: [PT_PAGINATOR_PROVIDER],
  declarations: [ActivityComponent],
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule, MatPaginatorModule, SharedModule, DateInputComponent,
    RouterModule.forChild([{ path: '', component: ActivityComponent }])]
})
export class ActivityModule { }
