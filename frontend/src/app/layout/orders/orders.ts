import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { IOrder } from '../../core/models/order.model';
import { OrderService } from '../../core/services/order-service';
import { getErrorMessage } from '../../core/utils/error-message';
import { PricePipe } from '../../core/utils/price-pipe';
import { StatusBadge } from '../../shared/status-badge/status-badge';

@Component({
  imports: [DatePipe, RouterLink, PricePipe, StatusBadge],
  selector: 'app-orders',
  styleUrl: './orders.css',
  templateUrl: './orders.html',
})
export class Orders {
  private _orderService = inject(OrderService);

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  orders = signal<IOrder[]>([]);

  constructor() {
    this._orderService
      .getMyOrders()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (res) => {
          this.orders.set(res.data);
          this.status.set('ready');
        },
        error: (err: unknown) => {
          this.errorMessage.set(getErrorMessage(err));
          this.status.set('error');
        },
      });
  }
}
