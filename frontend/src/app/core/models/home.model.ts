import { IProduct, Season } from './product.model';

export interface IHomeData {
  currentSeason: Season;
  newArrivals: IProduct[];
  bestSellers: IProduct[];
}
