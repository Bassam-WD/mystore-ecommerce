import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { IDateRange, IOverallSales, ISalesReport } from '../../core/models/report.model';
import { ReportService } from '../../core/services/report-service';
import { getErrorMessage } from '../../core/utils/error-message';
import { PricePipe } from '../../core/utils/price-pipe';

const emptyTotals: IOverallSales = { totalSalesAmount: 0, totalUnits: 0, numberOfOrders: 0 };

function toDateInput(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function thisMonth(): IDateRange {
  const today = new Date();
  return {
    startDate: toDateInput(new Date(today.getFullYear(), today.getMonth(), 1)),
    endDate: toDateInput(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
  };
}

function startBeforeEnd(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDate')?.value;
  const end = group.get('endDate')?.value;
  return start && end && start > end ? { rangeOrder: true } : null;
}

@Component({
  imports: [DecimalPipe, ReactiveFormsModule, PricePipe],
  selector: 'app-reports',
  styleUrl: './reports.css',
  templateUrl: './reports.html',
})
export class Reports {
  private _reportService = inject(ReportService);
  private _formBuilder = inject(NonNullableFormBuilder);

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  report = signal<ISalesReport | null>(null);

  metrics = computed(() => {
    const totals = this.report()?.overallSales[0] ?? emptyTotals;
    return [
      { label: 'Revenue', isPrice: true, value: totals.totalSalesAmount },
      { label: 'Orders', isPrice: false, value: totals.numberOfOrders },
      { label: 'Units sold', isPrice: false, value: totals.totalUnits },
    ];
  });

  monthlyRows = computed(() =>
    (this.report()?.monthlySales ?? []).map((item) => ({
      key: `${item._id.year}-${item._id.month}`,
      label: new Date(item._id.year, item._id.month - 1).toLocaleString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
      revenue: item.totalRevenue,
      quantity: item.totalQuantity,
      orders: item.totalPurchases,
    })),
  );

  rangeForm = this._formBuilder.group(
    {
      startDate: [thisMonth().startDate, Validators.required],
      endDate: [thisMonth().endDate, Validators.required],
    },
    { validators: startBeforeEnd },
  );

  constructor() {
    this.load();
  }

  load() {
    if (this.rangeForm.invalid) {
      this.rangeForm.markAllAsTouched();
      return;
    }
    this.status.set('loading');
    this._reportService.getSales(this.rangeForm.getRawValue()).subscribe({
      next: (res) => {
        this.report.set(res.data);
        this.status.set('ready');
      },
      error: (err: unknown) => {
        this.errorMessage.set(getErrorMessage(err));
        this.status.set('error');
      },
    });
  }

  resetRange() {
    this.rangeForm.reset();
    this.load();
  }
}
