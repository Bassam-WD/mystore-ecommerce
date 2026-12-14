import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { env } from '../../../../environment/env';
import { ContentPageName, IContentPage } from '../models/content-page.model';
import { IRes } from '../models/response.model';

@Service()
export class ContentPageService {
  private _http = inject(HttpClient);

  getPage(page: ContentPageName) {
    return this._http.get<IRes<IContentPage>>(env.apiURL + page);
  }

  createPage(page: ContentPageName, content: string) {
    return this._http.post<{ message: string }>(env.apiURL + page, { content });
  }

  updatePage(page: ContentPageName, content: string) {
    return this._http.patch<{ message: string }>(env.apiURL + page, { content });
  }

  deletePage(page: ContentPageName) {
    return this._http.delete<{ message: string }>(env.apiURL + page);
  }
}
