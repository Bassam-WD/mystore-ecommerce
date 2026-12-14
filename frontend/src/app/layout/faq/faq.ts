import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { IFaq } from '../../core/models/faq.model';
import { FaqService } from '../../core/services/faq-service';
import { getErrorMessage } from '../../core/utils/error-message';

@Component({
  imports: [RouterLink],
  selector: 'app-faq',
  styleUrl: './faq.css',
  templateUrl: './faq.html',
})
export class Faq {
  private _faqService = inject(FaqService);

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  faqs = signal<IFaq[]>([]);

  constructor() {
    this._faqService
      .getFaqs()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (res) => {
          this.faqs.set(res.data);
          this.status.set('ready');
        },
        error: (err: unknown) => {
          this.errorMessage.set(getErrorMessage(err));
          this.status.set('error');
        },
      });
  }
}
