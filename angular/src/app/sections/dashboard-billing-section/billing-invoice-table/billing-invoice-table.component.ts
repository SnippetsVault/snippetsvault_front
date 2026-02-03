import { CommonModule } from '@angular/common';
import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { DataTableComponent } from '../../../components/table/data-table/data-table.component';
import { TableColumn } from '../../../components/table/table.model';

interface Invoice {
  id: number;
  name: string;
  date: string;
  price: string;
  plan: string;
  status: string;
}

@Component({
  selector: 'app-billing-invoice-table',
  imports: [
    CommonModule,
    DataTableComponent,
  ],
  templateUrl: './billing-invoice-table.component.html',
})
export class BillingInvoiceTableComponent implements OnInit {
  @ViewChild('invoiceActionsTemplate', { static: true }) invoiceActionsTemplate!: TemplateRef<any>;

  invoices: Invoice[] = [
    {
      id: 1,
      name: 'Invoice #012 - May 2024',
      date: '2024-05-01',
      price: '$120.00',
      plan: 'Starter Plan',
      status: 'Paid'
    },
    {
      id: 2,
      name: 'Invoice #013 - June 2024',
      date: '2024-06-01',
      price: '$120.00',
      plan: 'Starter Plan',
      status: 'Paid'
    },
    {
      id: 3,
      name: 'Invoice #014 - July 2024',
      date: '2024-07-01',
      price: '$120.00',
      plan: 'Starter Plan',
      status: 'Unpaid'
    },
    {
      id: 4,
      name: 'Invoice #015 - August 2024',
      date: '2024-08-01',
      price: '$250.00',
      plan: 'Pro Plan',
      status: 'Paid'
    },
    {
      id: 5,
      name: 'Invoice #016 - September 2024',
      date: '2024-09-01',
      price: '$250.00',
      plan: 'Pro Plan',
      status: 'Paid'
    },
    {
      id: 6,
      name: 'Invoice #017 - October 2024',
      date: '2024-10-01',
      price: '$250.00',
      plan: 'Pro Plan',
      status: 'Unpaid'
    },
    {
      id: 7,
      name: 'Invoice #018 - November 2024',
      date: '2024-11-01',
      price: '$500.00',
      plan: 'Enterprise Plan',
      status: 'Paid'
    },
    {
      id: 8,
      name: 'Invoice #019 - December 2024',
      date: '2024-12-01',
      price: '$500.00',
      plan: 'Enterprise Plan',
      status: 'Paid'
    },
    {
      id: 9,
      name: 'Invoice #020 - January 2025',
      date: '2025-01-01',
      price: '$500.00',
      plan: 'Enterprise Plan',
      status: 'Unpaid'
    },
    {
      id: 10,
      name: 'Invoice #021 - February 2025',
      date: '2025-02-01',
      price: '$500.00',
      plan: 'Enterprise Plan',
      status: 'Paid'
    },
    {
      id: 11,
      name: 'Invoice #022 - March 2025',
      date: '2025-03-01',
      price: '$120.00',
      plan: 'Starter Plan',
      status: 'Paid'
    },
    {
      id: 12,
      name: 'Invoice #023 - April 2025',
      date: '2025-04-01',
      price: '$120.00',
      plan: 'Starter Plan',
      status: 'Unpaid'
    }
  ];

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
        header: 'billing.invoice.status',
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

  onDownloadInvoice(id: number): void {
    console.log(`Download invoice ${id}`);
  }

  onViewInvoice(id: number): void {
    console.log(`View invoice ${id}`);
  }
}
