import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ContentPageName } from '../../core/models/content-page.model';
import { ContentPageService } from '../../core/services/content-page-service';
import { getErrorMessage } from '../../core/utils/error-message';

@Component({
  selector: 'app-content-page',
  styleUrl: './content-page.css',
  templateUrl: './content-page.html',
})
export class ContentPage {
  private _contentPageService = inject(ContentPageService);
  private _route = inject(ActivatedRoute);

  title: string = this._route.snapshot.data['title'];
  status = signal<'loading' | 'ready' | 'empty' | 'error'>('loading');
  errorMessage = signal('');
  content = signal('');

  constructor() {
    const page: ContentPageName = this._route.snapshot.data['page'];
    this._contentPageService
      .getPage(page)
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (res) => {
          this.content.set(res.data.content);
          this.status.set(res.data.content.trim() ? 'ready' : 'empty');
        },
        error: (err: unknown) => {
          if (err instanceof HttpErrorResponse && err.status === 404) {
            this.status.set('empty');
            return;
          }
          this.errorMessage.set(getErrorMessage(err));
          this.status.set('error');
        },
      });
  }
}
