import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ICanDeactivate } from '../../core/models/canDeactivate.model';
import { ContentPageName } from '../../core/models/content-page.model';
import { ContentPageService } from '../../core/services/content-page-service';
import { getErrorMessage } from '../../core/utils/error-message';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-content-editor',
  styleUrl: './content-editor.css',
  templateUrl: './content-editor.html',
})
export class ContentEditor implements ICanDeactivate {
  private _contentPageService = inject(ContentPageService);
  private _route = inject(ActivatedRoute);
  private _formBuilder = inject(NonNullableFormBuilder);
  private _page: ContentPageName = this._route.snapshot.data['page'];

  title: string = this._route.snapshot.data['title'];
  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  actionError = signal('');
  actionMessage = signal('');
  isBusy = signal(false);
  exists = signal(false);

  contentForm = this._formBuilder.group({
    content: ['', [Validators.required, Validators.minLength(10)]],
  });

  constructor() {
    this._contentPageService
      .getPage(this._page)
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (res) => {
          this.contentForm.reset({ content: res.data.content });
          this.exists.set(true);
          this.status.set('ready');
        },
        error: (err: unknown) => {
          if (err instanceof HttpErrorResponse && err.status === 404) {
            this.status.set('ready');
            return;
          }
          this.errorMessage.set(getErrorMessage(err));
          this.status.set('error');
        },
      });
  }

  canDeactivate() {
    if (this.contentForm.dirty) {
      return confirm('You have unsaved changes. Leave this page?');
    }
    return true;
  }

  save() {
    if (this.contentForm.invalid) {
      this.contentForm.markAllAsTouched();
      return;
    }
    const content = this.contentForm.getRawValue().content.trim();
    const request = this.exists()
      ? this._contentPageService.updatePage(this._page, content)
      : this._contentPageService.createPage(this._page, content);
    this._start();
    request.subscribe({
      next: () => {
        this.contentForm.markAsPristine();
        this.exists.set(true);
        this._done('Saved.');
      },
      error: (err: unknown) => this._fail(err),
    });
  }

  delete() {
    if (!confirm(`Delete the ${this.title.toLowerCase()}? The public page will be empty.`)) {
      return;
    }
    this._start();
    this._contentPageService.deletePage(this._page).subscribe({
      next: () => {
        this.contentForm.reset({ content: '' });
        this.exists.set(false);
        this._done('Deleted.');
      },
      error: (err: unknown) => this._fail(err),
    });
  }

  private _start() {
    this.isBusy.set(true);
    this.actionError.set('');
    this.actionMessage.set('');
  }

  private _done(message: string) {
    this.actionMessage.set(message);
    this.isBusy.set(false);
  }

  private _fail(err: unknown) {
    this.actionError.set(getErrorMessage(err));
    this.isBusy.set(false);
  }
}
