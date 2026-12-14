import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { env } from '../../../../environment/env';
import { IRes } from '../models/response.model';
import { CurrentSeason, ISettings } from '../models/settings.model';

@Service()
export class SettingsService {
  private _http = inject(HttpClient);
  private _apiURL = env.apiURL + 'settings';

  getSettings() {
    return this._http.get<IRes<ISettings>>(this._apiURL);
  }

  updateSeason(currentSeason: CurrentSeason) {
    return this._http.patch<{ message: string }>(`${this._apiURL}/season`, { currentSeason });
  }
}
