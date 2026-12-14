import { Season } from './product.model';

export type CurrentSeason = Exclude<Season, 'all'>;

export interface ISettings {
  currentSeason: CurrentSeason;
}
