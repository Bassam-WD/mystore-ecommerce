import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { env } from '../../../../environment/env';
import { IProduct, IProductData, IProductQuery } from '../models/product.model';
import { IPagedRes, IRes } from '../models/response.model';

@Service()
export class ProductService {
  private _http = inject(HttpClient);
  private _apiURL = env.apiURL + 'products';

  getProducts(query: IProductQuery) {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this._http.get<IPagedRes<IProduct>>(this._apiURL, { params });
  }

  getProductBySlug(slug: string) {
    return this._http.get<IRes<IProduct>>(`${this._apiURL}/${slug}`);
  }

  getAdminProducts(search: string, page: number) {
    let params = new HttpParams().set('page', page);
    if (search) {
      params = params.set('search', search);
    }
    return this._http.get<IPagedRes<IProduct>>(`${this._apiURL}/admin`, { params });
  }

  createProduct(product: IProductData, images: File[]) {
    const formData = new FormData();
    for (const [key, value] of Object.entries(product)) {
      formData.append(key, String(value));
    }
    for (const image of images) {
      formData.append('images', image);
    }
    return this._http.post<IRes<IProduct>>(this._apiURL, formData);
  }

  updateProduct(id: string, changes: Partial<IProductData>) {
    return this._http.patch<IRes<IProduct>>(`${this._apiURL}/${id}`, changes);
  }

  deleteProduct(id: string) {
    return this._http.delete<{ message: string }>(`${this._apiURL}/${id}`);
  }
}
