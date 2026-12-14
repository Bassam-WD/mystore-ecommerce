import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { env } from '../../../../environment/env';
import { IDateRange, ISalesReport } from '../models/report.model';
import { IRes } from '../models/response.model';

@Service()
export class ReportService {
  private _http = inject(HttpClient);
  private _apiURL = env.apiURL + 'reports';

  getSales(range: IDateRange) {
    return this._http.get<IRes<ISalesReport>>(`${this._apiURL}/sales`, {
      params: {
        startDate: new Date(`${range.startDate}T00:00:00`).toISOString(),
        endDate: new Date(`${range.endDate}T23:59:59.999`).toISOString(),
      },
    });
  }
}
