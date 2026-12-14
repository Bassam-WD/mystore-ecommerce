import { CanDeactivateFn } from '@angular/router';
import { ICanDeactivate } from '../models/canDeactivate.model';

export const canDeactivateGuard: CanDeactivateFn<ICanDeactivate> = (component) =>
  component.canDeactivate();
