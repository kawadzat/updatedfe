import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxSpinnerModule } from 'ngx-spinner';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { PaginatorModule } from 'primeng/paginator';
import { InputTextModule } from 'primeng/inputtext';

import { DropdownModule } from 'primeng/dropdown';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { RippleModule } from 'primeng/ripple';
import { CalendarModule } from 'primeng/calendar';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfirmationService, MessageService } from 'primeng/api';

import { ItinventoryRoutingModule } from './itinventory-routing.module';
import { SharedModule } from '../shared/shared.module';


import { Toast } from 'ngx-toastr';
import { ToastModule } from 'primeng/toast';
import { LaptopComponent } from './laptop/laptop.component';
import { AntivirusComponent } from './antivirus/antivirus.component';
import { TagModule } from 'primeng/tag';
import { CheckboxModule } from 'primeng/checkbox';
import { InputNumberModule } from 'primeng/inputnumber';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MaintenanceComponent } from './maintenance/maintenance.component';
import { PendingAcknowledgementComponent } from './pending-acknowledgement/pending-acknowledgement.component';
import { LaptopPendingAcknowledgementComponent } from './laptop-pending-acknowledgment/laptop-pending-acknowledgment.component';
import { SignaturePadModule } from 'angular2-signaturepad';
import { AddAntivirusModalComponent } from './add-antivirus-modal/add-antivirus-modal.component';
import { LicenseComponent } from './license/license.component';
import { SSLCertificateComponent } from './sslcertificate/sslcertificate.component';
import { LinesComponent } from './lines/lines.component';


@NgModule({
  declarations: [
    LaptopComponent,
    LicenseComponent,
    AntivirusComponent,
    MaintenanceComponent,
    PendingAcknowledgementComponent,
    LaptopPendingAcknowledgementComponent,
    AddAntivirusModalComponent,
    SSLCertificateComponent,
    LinesComponent
  ],
  imports: [
    CommonModule,
    TableModule,
    TagModule,
    FormsModule,
    ToastModule,
    ConfirmDialogModule,
    ProgressSpinnerModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    ToastModule,
    ConfirmDialogModule,
    ItinventoryRoutingModule,
    SharedModule,
    NgxSpinnerModule,
    ButtonModule,
    PaginatorModule,
    InputTextModule,
    DropdownModule,
    MatSelectModule,
    MatFormFieldModule,
    TableModule,
    DialogModule,
    RippleModule,
    FormsModule,
    ReactiveFormsModule,
    CalendarModule,
    InputTextareaModule,
    ConfirmDialogModule,
    ToolbarModule,
    ToastModule,
    TagModule,
    CheckboxModule,
    InputNumberModule,
    ProgressSpinnerModule,
    SignaturePadModule
  ],
  providers: [
    ConfirmationService,MessageService
  ]
})
export class ItinventoryModule { }
