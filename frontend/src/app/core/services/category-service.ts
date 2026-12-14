import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { forkJoin, map, of, shareReplay, switchMap } from 'rxjs';
import { env } from '../../../../environment/env';
import { ICategory, ICategoryData, ICategoryNode } from '../models/category.model';
import { IRes } from '../models/response.model';

@Service()
export class CategoryService {
  private _http = inject(HttpClient);
  private _apiURL = env.apiURL + 'categories';

  private _categoryTree = this.loadCategoryTree().pipe(shareReplay(1));

  getMainCategories() {
    return this._http.get<IRes<ICategory[]>>(this._apiURL);
  }

  getSubcategories(slug: string) {
    return this._http.get<IRes<ICategory[]>>(`${this._apiURL}/${slug}/subcategories`);
  }

  getCategoryTree() {
    return this._categoryTree;
  }

  loadCategoryTree() {
    return this.getMainCategories().pipe(
      switchMap((res) =>
        res.data.length
          ? forkJoin(
              res.data.map((category) =>
                this.getSubcategories(category.slug).pipe(
                  map((sub): ICategoryNode => ({ category, subcategories: sub.data })),
                ),
              ),
            )
          : of([]),
      ),
    );
  }

  createCategory(category: ICategoryData) {
    return this._http.post<{ message: string }>(this._apiURL, category);
  }

  renameCategory(id: string, name: string) {
    return this._http.patch<{ message: string }>(`${this._apiURL}/${id}`, { name });
  }

  deleteCategory(id: string) {
    return this._http.delete<{ message: string }>(`${this._apiURL}/${id}`);
  }
}
