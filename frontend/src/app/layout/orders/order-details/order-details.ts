import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, catchError, switchMap, tap } from 'rxjs';
import { IOrder } from '../../../core/models/order.model';
import { OrderService } from '../../../core/services/order-service';
import { getErrorMessage } from '../../../core/utils/error-message';
import { canCancelOrder } from '../../../core/utils/order-status';
import { PricePipe } from '../../../core/utils/price-pipe';
import { StatusBadge } from '../../../shared/status-badge/status-badge';

@Component({
  imports: [DatePipe, RouterLink, PricePipe, StatusBadge],
  selector: 'app-order-details',
  styleUrl: './order-details.css',
  templateUrl: './order-details.html',
})
export class OrderDetails {
  private _orderService = inject(OrderService);
  private _route = inject(ActivatedRoute);

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  cancelError = signal('');
  isCancelling = signal(false);
  order = signal<IOrder | null>(null);

  isCancellable = computed(() => {
    const order = this.order();
    return !!order && canCancelOrder(order.status);
  });

  constructor() {
    this._route.paramMap
      .pipe(
        tap(() => this.status.set('loading')),
        switchMap((params) =>
          this._orderService.getOrderById(params.get('id') ?? '').pipe(
            tap((res) => {
              this.order.set(res.data);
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

  cancel(order: IOrder) {
    if (!confirm('Cancel this order?')) {
      return;
    }
    this.isCancelling.set(true);
    this.cancelError.set('');
    this._orderService
      .cancelOrder(order._id)
      .pipe(switchMap(() => this._orderService.getOrderById(order._id)))
      .subscribe({
        next: (res) => {
          this.order.set(res.data);
          this.isCancelling.set(false);
        },
        error: (err: unknown) => {
          this.cancelError.set(getErrorMessage(err));
          this.isCancelling.set(false);
        },
      });
  }
}
