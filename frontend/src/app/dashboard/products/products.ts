import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router, RouterLink } from '@angular/router';
import { BehaviorSubject, EMPTY, catchError, combineLatest, switchMap, tap } from 'rxjs';
import { IProduct } from '../../core/models/product.model';
import { IPagedRes } from '../../core/models/response.model';
import { ProductService } from '../../core/services/product-service';
import { getErrorMessage } from '../../core/utils/error-message';
import { ImageUrlPipe } from '../../core/utils/image-url-pipe';
import { PricePipe } from '../../core/utils/price-pipe';
import { seasonLabels } from '../../core/utils/season';
import { Pagination } from '../../shared/pagination/pagination';

function readPage(params: ParamMap) {
  const page = Number(params.get('page'));
  return Number.isInteger(page) && page > 0 ? page : 1;
}

@Component({
  imports: [ReactiveFormsModule, RouterLink, ImageUrlPipe, PricePipe, Pagination],
  selector: 'app-products',
  styleUrl: './products.css',
  templateUrl: './products.html',
})
export class Products {
  private _productService = inject(ProductService);
  private _route = inject(ActivatedRoute);
  private _router = inject(Router);
  private _formBuilder = inject(NonNullableFormBuilder);
  private _reload = new BehaviorSubject<void>(undefined);

  seasonLabels = seasonLabels;

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  actionError = signal('');
  deletingId = signal<string | null>(null);
  result = signal<IPagedRes<IProduct> | null>(null);
  products = computed(() => this.result()?.data ?? []);

  searchForm = this._formBuilder.group({ search: [''] });

  constructor() {
    combineLatest([this._route.queryParamMap, this._reload])
      .pipe(
        tap(([params]) => {
          this.searchForm.setValue({ search: params.get('search') ?? '' });
          this.status.set('loading');
        }),
        switchMap(([params]) =>
          this._productService.getAdminProducts(params.get('search') ?? '', readPage(params)).pipe(
            tap((res) => {
              this.result.set(res);
              this.status.set('ready');
            }),
            catchError((err: unknown) => {
              this.errorMessage.set(getErrorMessage(err));
              this.status.set('error');
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  search() {
    this._router.navigate([], {
      relativeTo: this._route,
      queryParams: { search: this.searchForm.getRawValue().search.trim() || null, page: null },
    });
  }

  goToPage(page: number) {
    this._router.navigate([], {
      relativeTo: this._route,
      queryParams: { page: page > 1 ? page : null },
      queryParamsHandling: 'merge',
    });
  }

  delete(product: IProduct) {
    if (!confirm(`Delete "${product.name}"?`)) {
      return;
    }
    this.deletingId.set(product._id);
    this.actionError.set('');
    this._productService.deleteProduct(product._id).subscribe({
      next: () => {
        this.deletingId.set(null);
        const page = this.result()?.currentPage ?? 1;
        if (this.products().length === 1 && page > 1) {
          this.goToPage(page - 1);
        } else {
          this._reload.next();
        }
      },
      error: (err: unknown) => {
        this.actionError.set(getErrorMessage(err));
        this.deletingId.set(null);
      },
    });
  }
}
