import { IOrder, IOrderCustomer, OrderStatus } from '../models/order.model';

export type StatusTone = 'neutral' | 'progress' | 'good' | 'bad';

export const orderStatuses: OrderStatus[] = [
  'pending',
  'preparing',
  'shipped',
  'delivered',
  'rejected',
  'cancelledByUser',
  'cancelledByAdmin',
  'refunded',
];

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: 'Pending',
  preparing: 'Preparing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  rejected: 'Rejected',
  cancelledByUser: 'Cancelled by customer',
  cancelledByAdmin: 'Cancelled by store',
  refunded: 'Refunded',
};

export const orderStatusTones: Record<OrderStatus, StatusTone> = {
  pending: 'neutral',
  preparing: 'progress',
  shipped: 'progress',
  delivered: 'good',
  rejected: 'bad',
  cancelledByUser: 'bad',
  cancelledByAdmin: 'bad',
  refunded: 'neutral',
};

export function canCancelOrder(status: OrderStatus): boolean {
  return status === 'pending' || status === 'preparing';
}

export function isOrderCancelled(status: OrderStatus): boolean {
  return status === 'cancelledByUser' || status === 'cancelledByAdmin';
}

export function getOrderCustomer(order: IOrder): IOrderCustomer | null {
  return typeof order.user === 'string' ? null : order.user;
}
