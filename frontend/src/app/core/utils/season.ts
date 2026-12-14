import { Season } from '../models/product.model';

export const seasons: Season[] = ['all', 'summer', 'winter'];

export const seasonLabels: Record<Season, string> = {
  all: 'All seasons',
  summer: 'Summer',
  winter: 'Winter',
};
