import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { env } from '../../../../environment/env';
import { IListRes } from '../models/response.model';
import { IAdminTestimonial, ITestimonial, ITestimonialData } from '../models/testimonial.model';

@Service()
export class TestimonialService {
  private _http = inject(HttpClient);
  private _apiURL = env.apiURL + 'testimonials';

  getTestimonials() {
    return this._http.get<IListRes<ITestimonial>>(this._apiURL);
  }

  addTestimonial(testimonial: ITestimonialData) {
    return this._http.post<{ message: string }>(this._apiURL, testimonial);
  }

  getAdminTestimonials() {
    return this._http.get<IListRes<IAdminTestimonial>>(`${this._apiURL}/admin`);
  }

  setApproval(id: string, isApproved: boolean) {
    return this._http.patch<{ message: string }>(`${this._apiURL}/admin/${id}`, { isApproved });
  }
}
