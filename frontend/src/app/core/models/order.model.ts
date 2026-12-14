import { IListRes } from './response.model';

export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'rejected'
  | 'cancelledByUser'
  | 'cancelledByAdmin'
  | 'refunded';

export interface IOrderCustomer {
  _id: string;
  name: string;
  email: string;
}

export interface IShippingAddress {
  label: string;
  address: string;
  phone: string;
}

export interface IOrderItem {
  product: string;
  name: string;
  price: number;
  quantity: number;
}

export interface IOrder {
  _id: string;
  user: string | IOrderCustomer;
  items: IOrderItem[];
  totalAmount: number;
  status: OrderStatus;
  shippingAddress: IShippingAddress;
  createdAt: string;
}

export interface IAdminOrdersRes extends IListRes<IOrder> {
  totalOrders: number;
  currentPage: number;
  totalPages: number;
}

export interface ICreateOrder {
  items: { product: string; quantity: number }[];
  shippingAddress: IShippingAddress;
}
