import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, catchError, map, of, startWith } from 'rxjs';
import { MessageService } from '../../core/services/message-service';
import { OrderService } from '../../core/services/order-service';
import { TestimonialService } from '../../core/services/testimonial-service';
import { getErrorMessage } from '../../core/utils/error-message';
import { getOrderCustomer } from '../../core/utils/order-status';
import { PricePipe } from '../../core/utils/price-pipe';

interface IPanel<T> {
  status: 'loading' | 'ready' | 'error';
  count: number;
  items: T[];
  errorMessage: string;
}

const previewSize = 5;

function toPanel<T>(source: Observable<{ count: number; items: T[] }>) {
  return source.pipe(
    map(({ count, items }): IPanel<T> => ({
      status: 'ready',
      count,
      items: items.slice(0, previewSize),
      errorMessage: '',
    })),
    catchError((err: unknown) =>
      of<IPanel<T>>({ status: 'error', count: 0, items: [], errorMessage: getErrorMessage(err) }),
    ),
    startWith<IPanel<T>>({ status: 'loading', count: 0, items: [], errorMessage: '' }),
  );
}

@Component({
  imports: [DatePipe, RouterLink, PricePipe],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  private _orderService = inject(OrderService);
  private _testimonialService = inject(TestimonialService);
  private _messageService = inject(MessageService);

  getOrderCustomer = getOrderCustomer;

  pendingOrders = toSignal(
    toPanel(
      this._orderService
        .getAllOrders('pending', 1)
        .pipe(map((res) => ({ count: res.totalOrders, items: res.data }))),
    ),
    { requireSync: true },
  );

  pendingTestimonials = toSignal(
    toPanel(
      this._testimonialService.getAdminTestimonials().pipe(
        map((res) => res.data.filter((testimonial) => !testimonial.isApproved)),
        map((pending) => ({ count: pending.length, items: pending })),
      ),
    ),
    { requireSync: true },
  );

  unreadMessages = toSignal(
    toPanel(
      this._messageService
        .getMessages('unread')
        .pipe(map((res) => ({ count: res.results, items: res.data }))),
    ),
    { requireSync: true },
  );
}
