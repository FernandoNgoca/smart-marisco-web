import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { SharedModule } from '@app/shared/shared.module';
import { CompanyComponent } from './company.component';

@NgModule({
  declarations: [CompanyComponent],
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule, SharedModule, RouterModule.forChild([{ path: '', component: CompanyComponent }])]
})
export class CompanyModule { }
