import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, Observable, catchError, switchMap, tap } from 'rxjs';
import { IOrder, OrderStatus } from '../../../core/models/order.model';
import { OrderService } from '../../../core/services/order-service';
import { getErrorMessage } from '../../../core/utils/error-message';
import {
  getOrderCustomer,
  isOrderCancelled,
  orderStatusLabels,
  orderStatuses,
} from '../../../core/utils/order-status';
import { PricePipe } from '../../../core/utils/price-pipe';
import { StatusBadge } from '../../../shared/status-badge/status-badge';

@Component({
  imports: [DatePipe, ReactiveFormsModule, RouterLink, PricePipe, StatusBadge],
  selector: 'app-order-details',
  styleUrl: './order-details.css',
  templateUrl: './order-details.html',
})
export class OrderDetails {
  private _orderService = inject(OrderService);
  private _route = inject(ActivatedRoute);

  orderStatuses = orderStatuses;
  orderStatusLabels = orderStatusLabels;

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  actionError = signal('');
  actionMessage = signal('');
  isBusy = signal(false);
  order = signal<IOrder | null>(null);

  customer = computed(() => {
    const order = this.order();
    return order ? getOrderCustomer(order) : null;
  });
  isCancellable = computed(() => {
    const order = this.order();
    return !!order && !isOrderCancelled(order.status);
  });

  statusControl = new FormControl<OrderStatus>('pending', { nonNullable: true });

  constructor() {
    this._route.paramMap
      .pipe(
        tap(() => this.status.set('loading')),
        switchMap((params) =>
          this._orderService.getOrderById(params.get('id') ?? '').pipe(
            tap((res) => {
              this._setOrder(res.data);
              this.status.set('ready');
            }),
            catchError((err: unknown) => {
              this.errorMessage.set(getErrorMessage(err));
              this.status.set('error');
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  updateStatus(order: IOrder) {
    const status = this.statusControl.value;
    if (status === order.status) {
      return;
    }
    this._run(
      this._orderService.updateOrderStatus(order._id, status),
      order._id,
      'Status updated.',
    );
  }

  cancel(order: IOrder) {
    if (!confirm('Cancel this order on behalf of the store?')) {
      return;
    }
    this._run(this._orderService.cancelOrderByAdmin(order._id), order._id, 'Order cancelled.');
  }

  private _run(request: Observable<{ message: string }>, id: string, successMessage: string) {
    this.isBusy.set(true);
    this.actionError.set('');
    this.actionMessage.set('');
    request.pipe(switchMap(() => this._orderService.getOrderById(id))).subscribe({
      next: (res) => {
        this._setOrder(res.data);
        this.actionMessage.set(successMessage);
        this.isBusy.set(false);
      },
      error: (err: unknown) => {
        this.actionError.set(getErrorMessage(err));
        this.isBusy.set(false);
      },
    });
  }

  private _setOrder(order: IOrder) {
    this.order.set(order);
    this.statusControl.setValue(order.status);
  }
}
