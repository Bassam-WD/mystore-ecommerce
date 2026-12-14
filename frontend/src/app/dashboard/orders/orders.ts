import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router, RouterLink } from '@angular/router';
import { EMPTY, catchError, switchMap, tap } from 'rxjs';
import { IAdminOrdersRes, OrderStatus } from '../../core/models/order.model';
import { OrderService } from '../../core/services/order-service';
import { getErrorMessage } from '../../core/utils/error-message';
import { getOrderCustomer, orderStatusLabels, orderStatuses } from '../../core/utils/order-status';
import { PricePipe } from '../../core/utils/price-pipe';
import { Pagination } from '../../shared/pagination/pagination';
import { StatusBadge } from '../../shared/status-badge/status-badge';

function readStatus(params: ParamMap): OrderStatus {
  const status = params.get('status');
  return orderStatuses.find((item) => item === status) ?? 'pending';
}

function readPage(params: ParamMap) {
  const page = Number(params.get('page'));
  return Number.isInteger(page) && page > 0 ? page : 1;
}

@Component({
  imports: [DatePipe, ReactiveFormsModule, RouterLink, PricePipe, Pagination, StatusBadge],
  selector: 'app-orders',
  styleUrl: './orders.css',
  templateUrl: './orders.html',
})
export class Orders {
  private _orderService = inject(OrderService);
  private _route = inject(ActivatedRoute);
  private _router = inject(Router);

  orderStatuses = orderStatuses;
  orderStatusLabels = orderStatusLabels;
  getOrderCustomer = getOrderCustomer;

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  selectedStatus = signal<OrderStatus>('pending');
  result = signal<IAdminOrdersRes | null>(null);
  orders = computed(() => this.result()?.data ?? []);

  statusControl = new FormControl<OrderStatus>('pending', { nonNullable: true });

  constructor() {
    this._route.queryParamMap
      .pipe(
        tap((params) => {
          const status = readStatus(params);
          this.selectedStatus.set(status);
          this.statusControl.setValue(status);
          this.status.set('loading');
        }),
        switchMap((params) =>
          this._orderService.getAllOrders(readStatus(params), readPage(params)).pipe(
            tap((res) => {
              this.result.set(res);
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

  changeStatus() {
    this._router.navigate([], {
      relativeTo: this._route,
      queryParams: { status: this.statusControl.value, page: null },
    });
  }

  goToPage(page: number) {
    this._router.navigate([], {
      relativeTo: this._route,
      queryParams: { page: page > 1 ? page : null },
      queryParamsHandling: 'merge',
    });
  }
}
