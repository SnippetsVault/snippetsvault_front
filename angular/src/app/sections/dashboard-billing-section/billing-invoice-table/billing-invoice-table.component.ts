import { Component, OnInit, TemplateRef, ViewChild, Input } from '@angular/core';
import { DataTableComponent } from '../../../components/table/data-table/data-table.component';
import { TableColumn } from '../../../components/table/table.model';
import { CardComponent } from '../../../components/card/card.component';

interface Invoice {
  id: string | number;
  name: string;
  date: string;
  price: string;
  plan: string;
  status: string;
  pdfUrl?: string;
}

@Component({
  selector: 'app-billing-invoice-table',
  imports: [
    DataTableComponent,
    CardComponent
  ],
  templateUrl: './billing-invoice-table.component.html',
})
export class BillingInvoiceTableComponent implements OnInit {
  @ViewChild('invoiceActionsTemplate', { static: true }) invoiceActionsTemplate!: TemplateRef<any>;

  _invoices: Invoice[] = [];

  @Input() loading: boolean = false;

  @Input('invoices')
  set invoicesData(data: any[]) {
    if (data) {
      this._invoices = data.map(inv => ({
        id: inv.id,
        name: 'Invoice',
        date: new Date(inv.created * 1000).toISOString().split('T')[0], // Simple date format YYYY-MM-DD
        price: (inv.amount_paid / 100).toFixed(2) + ' ' + inv.currency.toUpperCase(),
        plan: '-',
        status: inv.status.charAt(0).toUpperCase() + inv.status.slice(1),
        pdfUrl: inv.invoice_pdf
      }));
    }
  }

  get invoices(): Invoice[] {
    return this._invoices;
  }

  currentPage: number = 1;
  itemsPerPage: number = 5;

  columns: TableColumn[] = [];

  ngOnInit(): void {
    this.columns = [
      {
        header: 'billing.invoice.name',
        field: 'name',
        type: 'text',
        isMain: true
      },
      {
        header: 'billing.invoice.date',
        field: 'date',
        type: 'date'
      },
      {
        header: 'billing.invoice.price',
        field: 'price',
        type: 'text'
      },
      {
        header: 'billing.invoice.plan',
        field: 'plan',
        type: 'text'
      },
      {
        header: 'billing.invoice.status.title',
        field: 'status',
        type: 'badge',
        badgeConfig: {
          'Paid': {
            label: 'billing.invoice.status.paid',
            color: 'green'
          },
          'Unpaid': {
            label: 'billing.invoice.status.unpaid',
            color: 'red'
          }
        }
      },
      {
        header: 'billing.invoice.actions',
        field: 'actions',
        type: 'template',
        template: this.invoiceActionsTemplate
      }
    ];
  }

  get totalInvoices(): number {
    return this.invoices.length;
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }

  onItemsPerPageChange(itemsPerPage: number): void {
    this.itemsPerPage = itemsPerPage;
    this.currentPage = 1;
  }

  onDownloadAll(): void {
    console.log('Download All clicked');
  }

  onDownloadInvoice(id: string | number): void {
    const invoice = this.invoices.find(inv => inv.id === id);
    if (invoice && invoice.pdfUrl) {
      window.open(invoice.pdfUrl, '_blank');
    }
  }

  onViewInvoice(id: string | number): void {
    const invoice = this.invoices.find(inv => inv.id === id);
    if (invoice && invoice.pdfUrl) {
      window.open(invoice.pdfUrl, '_blank');
    }
  }
}
