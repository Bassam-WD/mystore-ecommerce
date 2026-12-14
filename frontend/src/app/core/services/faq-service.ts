import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { env } from '../../../../environment/env';
import { IFaq, IFaqData } from '../models/faq.model';
import { IListRes } from '../models/response.model';

@Service()
export class FaqService {
  private _http = inject(HttpClient);
  private _apiURL = env.apiURL + 'faqs';

  getFaqs() {
    return this._http.get<IListRes<IFaq>>(this._apiURL);
  }

  createFaq(faq: IFaqData) {
    return this._http.post<{ message: string }>(this._apiURL, faq);
  }

  updateFaq(id: string, faq: IFaqData) {
    return this._http.patch<{ message: string }>(`${this._apiURL}/${id}`, faq);
  }

  deleteFaq(id: string) {
    return this._http.delete<{ message: string }>(`${this._apiURL}/${id}`);
  }
}
