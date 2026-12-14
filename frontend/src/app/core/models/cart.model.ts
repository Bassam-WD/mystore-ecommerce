import { IRes } from './response.model';

export interface ICartProduct {
  _id: string;
  name: string;
  slug: string;
  images: string[];
  price: number;
  qty: number;
  isAvailable: boolean;
  isDeleted: boolean;
}

export interface ICartItem {
  product: ICartProduct;
  quantity: number;
  price: number;
}

export interface IPriceChange {
  productId: string;
  name: string;
  oldPrice: number;
  newPrice: number;
}

export interface ICartRes extends IRes<{ items: ICartItem[] }> {
  results: number;
  priceChanges: IPriceChange[];
}

export type ICartMutationRes = IRes<{ items: { quantity: number }[] }>;

export interface IGuestCartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface ICartLine {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  stock: number;
  isAvailable: boolean;
  issue: string | null;
  isPriceChanged: boolean;
  oldPrice: number;
  newPrice: number;
}
