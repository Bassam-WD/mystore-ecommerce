import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { env } from '../../../../environment/env';
import { IAdminOrdersRes, ICreateOrder, IOrder, OrderStatus } from '../models/order.model';
import { IListRes, IRes } from '../models/response.model';

@Service()
export class OrderService {
  private _http = inject(HttpClient);
  private _apiURL = env.apiURL + 'orders';

  createOrder(order: ICreateOrder) {
    return this._http.post<IRes<IOrder>>(this._apiURL, order);
  }

  getMyOrders() {
    return this._http.get<IListRes<IOrder>>(`${this._apiURL}/my-orders`);
  }

  getOrderById(id: string) {
    return this._http.get<IRes<IOrder>>(`${this._apiURL}/${id}`);
  }

  cancelOrder(id: string) {
    return this._http.patch<{ message: string }>(`${this._apiURL}/${id}/cancel`, {});
  }

  getAllOrders(status: OrderStatus, page: number) {
    return this._http.get<IAdminOrdersRes>(this._apiURL, {
      params: { status, page },
    });
  }

  updateOrderStatus(id: string, status: OrderStatus) {
    return this._http.patch<{ message: string }>(`${this._apiURL}/${id}/status`, { status });
  }

  cancelOrderByAdmin(id: string) {
    return this._http.patch<{ message: string }>(`${this._apiURL}/${id}/cancel-by-admin`, {});
  }
}
