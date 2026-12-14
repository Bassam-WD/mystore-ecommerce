export type Season = 'summer' | 'winter' | 'all';

export interface IProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  images: string[];
  price: number;
  qty: number;
  season: Season;
  isNewArrival: boolean;
  isBestSeller: boolean;
  categoryId: string;
  isAvailable: boolean;
}

export interface IProductData {
  name: string;
  description: string;
  price: number;
  qty: number;
  season: Season;
  isNewArrival: boolean;
  isBestSeller: boolean;
  categoryId: string;
  isAvailable: boolean;
}

export interface IProductQuery {
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: string;
  page?: number;
}
