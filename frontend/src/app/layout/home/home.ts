import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IHomeData } from '../../core/models/home.model';
import { HomeService } from '../../core/services/home-service';
import { getErrorMessage } from '../../core/utils/error-message';
import { Product } from '../products/product/product';
import { Testimonials } from './testimonials/testimonials';

@Component({
  imports: [Product, Testimonials],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  private _homeService = inject(HomeService);

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  home = signal<IHomeData | null>(null);

  constructor() {
    this._homeService
      .getHome()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (res) => {
          this.home.set(res.data);
          this.status.set('ready');
        },
        error: (err: unknown) => {
          this.errorMessage.set(getErrorMessage(err));
          this.status.set('error');
        },
      });
  }
}
