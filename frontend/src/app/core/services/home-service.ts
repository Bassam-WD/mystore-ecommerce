import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { env } from '../../../../environment/env';
import { IHomeData } from '../models/home.model';
import { IRes } from '../models/response.model';

@Service()
export class HomeService {
  private _http = inject(HttpClient);
  private _apiURL = env.apiURL + 'home';

  getHome() {
    return this._http.get<IRes<IHomeData>>(this._apiURL);
  }
}
