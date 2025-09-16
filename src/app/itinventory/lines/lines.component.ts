import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Router } from '@angular/router';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export interface LineItem {
  id?: number;
  fullName: string;
  network: string;
  phoneNumber: string;
  status: 'ACTIVE' | 'INACTIVE';
}

@Component({
  selector: 'app-lines',
  templateUrl: './lines.component.html',
  styleUrls: ['./lines.component.css']
})
export class LinesComponent implements OnInit {
  form!: FormGroup;
  items: LineItem[] = [];
  filteredItems: LineItem[] = [];
  editingItem: LineItem | null = null;
  displayDialog = false;
  searchTerm: string = '';
  
  networkOptions = [
    { label: 'Econet', value: 'Econet' },
    { label: 'NetOne', value: 'NetOne' }
  ];

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('LinesComponent initialized');
    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.maxLength(100)]],
      network: ['', [Validators.required, Validators.maxLength(50)]],
      phoneNumber: ['', [Validators.required, Validators.maxLength(20)]],
      status: ['ACTIVE', [Validators.required]]
    });

    // Seed with sample data until backend is connected
    this.items = [
      { id: 1, fullName: 'John Doe', network: 'Econet', phoneNumber: '0771234567', status: 'ACTIVE' },
      { id: 2, fullName: 'Jane Smith', network: 'NetOne', phoneNumber: '0719876543', status: 'INACTIVE' }
    ];
    
    // Initialize filtered items
    this.filteredItems = [...this.items];
  }

  openNew(): void {
    this.editingItem = null;
    this.form.reset({ status: 'ACTIVE' });
    this.displayDialog = true;
  }

  edit(item: LineItem): void {
    this.editingItem = item;
    this.form.reset(item);
    this.displayDialog = true;
  }

  delete(item: LineItem): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete the line for ${item.fullName}?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Yes, Delete',
      rejectLabel: 'Cancel',
      accept: () => {
        this.items = this.items.filter(i => i !== item);
        this.applySearch(); // Update filtered items after delete
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Line deleted successfully',
          life: 3000
        });
      },
      reject: () => {
        this.messageService.add({
          severity: 'info',
          summary: 'Cancelled',
          detail: 'Delete operation cancelled',
          life: 2000
        });
      }
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please fill in all required fields correctly',
        life: 3000
      });
      return;
    }
    const value: LineItem = this.form.value;
    if (this.editingItem) {
      Object.assign(this.editingItem, value);
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Line updated successfully',
        life: 3000
      });
    } else {
      const nextId = Math.max(...this.items.map(item => item.id || 0), 0) + 1;
      this.items.unshift({ id: nextId, ...value }); // Add to beginning of array
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Line added successfully',
        life: 3000
      });
    }
    this.displayDialog = false;
    this.applySearch(); // Update filtered items after save
  }

  applySearch(): void {
    if (!this.searchTerm || this.searchTerm.trim() === '') {
      this.filteredItems = [...this.items];
      return;
    }

    const searchTermLower = this.searchTerm.toLowerCase().trim();
    this.filteredItems = this.items.filter(item =>
      item.fullName.toLowerCase().includes(searchTermLower) ||
      item.network.toLowerCase().includes(searchTermLower) ||
      item.phoneNumber.toLowerCase().includes(searchTermLower) ||
      item.status.toLowerCase().includes(searchTermLower) ||
      (item.id?.toString() || '').includes(searchTermLower)
    );
  }

  onSearchChange(): void {
    this.applySearch();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.applySearch();
  }

  goback(): void {
    this.router.navigate(['/itinventory']);
  }

  exportToPDF(): void {
    if (this.filteredItems.length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'No Data',
        detail: 'No data available to export',
        life: 3000
      });
      return;
    }

    try {
      const doc = new jsPDF();

    // Logo image setup
    const logoImg = new Image();
    logoImg.src = 'assets/img/logo.png';
    logoImg.onload = () => {
      // Add logo to PDF
      const logoWidth = 20;
      const logoHeight = 20;
      const logoX = 10;
      const logoY = 8;
      doc.addImage(logoImg, 'PNG', logoX, logoY, logoWidth, logoHeight);

      // Add title
      const title = 'Judicial Service Commission';
      
      // Add search info to subtitle if filtering
      const searchInfo = this.searchTerm ? ` (Filtered: "${this.searchTerm}")` : '';
      const subtitle = `Lines Report${searchInfo}`;

      doc.setFontSize(16);
      const pageWidth = doc.internal.pageSize.width;
      const titleX = (pageWidth - doc.getTextWidth(title)) / 2;
      doc.text(title, titleX, 20);

      // Add subtitle below title
      doc.setFontSize(14);
      const subtitleX = (pageWidth - doc.getTextWidth(subtitle)) / 2;
      doc.text(subtitle, subtitleX, 30);

      // Add generation date
      const dateText = `Generated on: ${new Date().toLocaleDateString()}`;
      doc.setFontSize(10);
      const dateX = (pageWidth - doc.getTextWidth(dateText)) / 2;
      doc.text(dateText, dateX, 38);

      // Add footer
      const footerText = 'World class justice system @ 2024';
      doc.setFontSize(10);
      const footerTextX = (pageWidth - doc.getTextWidth(footerText)) / 2;
      const footerTextY = doc.internal.pageSize.height - 10;
      doc.text(footerText, footerTextX, footerTextY);

      // Use filtered data if search is active, otherwise use all data
      const dataToExport = this.searchTerm ? this.filteredItems : this.items;

      // Prepare table data
      const tableData = dataToExport.map(item => [
        item.id?.toString() || '',
        item.fullName,
        item.network,
        item.phoneNumber,
        item.status
      ]);

      // Add table
      autoTable(doc, {
        startY: 45,
        head: [['ID', 'Full Name', 'Network', 'Phone Number', 'Status']],
        body: tableData,
        theme: 'grid',
        styles: {
          fontSize: 10,
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [22, 160, 133], // JSC brand green color
        },
        alternateRowStyles: {
          fillColor: [240, 240, 240], // Light gray for alternate rows
        },
      });

      // Save the PDF
      doc.save('Lines_Report.pdf');
      
      this.messageService.add({
        severity: 'success',
        summary: 'Export Successful',
        detail: 'PDF exported successfully',
        life: 3000
      });
    };

    // Handle logo loading error
    logoImg.onerror = () => {
      console.warn('Logo could not be loaded, generating PDF without logo');
      // Generate PDF without logo if it fails to load
      this.generatePDFWithoutLogo(doc);
    };
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: 'Export Failed',
        detail: 'Failed to export PDF',
        life: 3000
      });
      console.error('PDF export error:', error);
    }
  }

  private generatePDFWithoutLogo(doc: jsPDF): void {
    // Add title without logo
    const title = 'Judicial Service Commission';
    const subtitle = 'Lines Report';

    doc.setFontSize(16);
    const pageWidth = doc.internal.pageSize.width;
    const titleX = (pageWidth - doc.getTextWidth(title)) / 2;
    doc.text(title, titleX, 20);

    doc.setFontSize(14);
    const subtitleX = (pageWidth - doc.getTextWidth(subtitle)) / 2;
    doc.text(subtitle, subtitleX, 30);

    // Add generation date
    const dateText = `Generated on: ${new Date().toLocaleDateString()}`;
    doc.setFontSize(10);
    const dateX = (pageWidth - doc.getTextWidth(dateText)) / 2;
    doc.text(dateText, dateX, 38);

    // Add footer
    const footerText = 'World class justice system @ 2024';
    doc.setFontSize(10);
    const footerTextX = (pageWidth - doc.getTextWidth(footerText)) / 2;
    const footerTextY = doc.internal.pageSize.height - 10;
    doc.text(footerText, footerTextX, footerTextY);

    // Prepare table data
    const tableData = this.items.map(item => [
      item.id?.toString() || '',
      item.fullName,
      item.network,
      item.phoneNumber,
      item.status
    ]);

    // Add table
    autoTable(doc, {
      startY: 45,
      head: [['ID', 'Full Name', 'Network', 'Phone Number', 'Status']],
      body: tableData,
      theme: 'grid',
      styles: {
        fontSize: 10,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [22, 160, 133], // JSC brand green color
      },
      alternateRowStyles: {
        fillColor: [240, 240, 240], // Light gray for alternate rows
      },
    });

    // Save the PDF
    doc.save('Lines_Report.pdf');
  }

  exportToExcel(): void {
    if (this.filteredItems.length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'No Data',
        detail: 'No data available to export',
        life: 3000
      });
      return;
    }

    try {
      // Use filtered data if search is active, otherwise use all data
      const dataToExport = this.searchTerm ? this.filteredItems : this.items;
    
    // Prepare data for Excel
    const excelData = dataToExport.map(item => ({
      'ID': item.id,
      'Full Name': item.fullName,
      'Network': item.network,
      'Phone Number': item.phoneNumber,
      'Status': item.status
    }));
    
    // Create workbook and worksheet
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Lines');
    
    // Set column widths
    const colWidths = [
      { wch: 5 },  // ID
      { wch: 20 }, // Full Name
      { wch: 12 }, // Network
      { wch: 15 }, // Phone Number
      { wch: 10 }  // Status
    ];
    ws['!cols'] = colWidths;
    
    // Generate Excel file and save
    const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const data: Blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
      // Add search info to filename if filtering
      const searchSuffix = this.searchTerm ? `-filtered-${this.searchTerm.replace(/[^a-zA-Z0-9]/g, '')}` : '';
      saveAs(data, `lines-report${searchSuffix}-${new Date().toISOString().split('T')[0]}.xlsx`);
      
      this.messageService.add({
        severity: 'success',
        summary: 'Export Successful',
        detail: 'Excel file exported successfully',
        life: 3000
      });
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: 'Export Failed',
        detail: 'Failed to export Excel file',
        life: 3000
      });
      console.error('Excel export error:', error);
    }
  }
}



