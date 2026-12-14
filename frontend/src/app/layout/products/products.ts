import { Component, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { EMPTY, catchError, of, switchMap, tap } from 'rxjs';
import { ICategoryNode } from '../../core/models/category.model';
import { IProduct } from '../../core/models/product.model';
import { IPagedRes } from '../../core/models/response.model';
import { CategoryService } from '../../core/services/category-service';
import { ProductService } from '../../core/services/product-service';
import { getErrorMessage } from '../../core/utils/error-message';
import { Pagination } from '../../shared/pagination/pagination';
import { Product } from './product/product';

const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'price', label: 'Price: low to high' },
  { value: '-price', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
  { value: '-name', label: 'Name: Z to A' },
];

function toNumber(value: string | null) {
  const number = Number(value);
  return value !== null && value !== '' && Number.isFinite(number) ? number : undefined;
}

@Component({
  imports: [ReactiveFormsModule, Product, Pagination],
  selector: 'app-products',
  styleUrl: './products.css',
  templateUrl: './products.html',
})
export class Products {
  private _productService = inject(ProductService);
  private _categoryService = inject(CategoryService);
  private _route = inject(ActivatedRoute);
  private _router = inject(Router);
  private _formBuilder = inject(NonNullableFormBuilder);

  private _params = toSignal(this._route.queryParamMap, { requireSync: true });

  sortOptions = sortOptions;
  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  result = signal<IPagedRes<IProduct> | null>(null);
  products = computed(() => this.result()?.data ?? []);

  categoryTree = toSignal(this._categoryService.getCategoryTree().pipe(catchError(() => of([]))), {
    initialValue: [],
  });

  filterForm = this._formBuilder.group({
    search: [''],
    mainCategoryId: [''],
    subcategoryId: [''],
    minPrice: this._formBuilder.control<number | null>(null, Validators.min(0)),
    maxPrice: this._formBuilder.control<number | null>(null, Validators.min(0)),
    sort: [''],
  });

  mainCategoryId = toSignal(this.filterForm.controls.mainCategoryId.valueChanges, {
    initialValue: '',
  });
  subcategories = computed(
    () =>
      this.categoryTree().find((node) => node.category._id === this.mainCategoryId())
        ?.subcategories ?? [],
  );

  constructor() {
    effect(() => this._fillForm(this._params(), this.categoryTree()));

    this._route.queryParamMap
      .pipe(
        tap(() => this.status.set('loading')),
        switchMap((params) =>
          this._productService
            .getProducts({
              categoryId: params.get('categoryId') ?? undefined,
              search: params.get('search') ?? undefined,
              minPrice: toNumber(params.get('minPrice')),
              maxPrice: toNumber(params.get('maxPrice')),
              sort: params.get('sort') ?? undefined,
              page: toNumber(params.get('page')),
            })
            .pipe(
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

  onMainCategoryChange() {
    this.filterForm.controls.subcategoryId.setValue('');
    this.apply();
  }

  apply() {
    if (this.filterForm.invalid) {
      this.filterForm.markAllAsTouched();
      return;
    }
    const value = this.filterForm.getRawValue();
    this._router.navigate([], {
      relativeTo: this._route,
      queryParams: {
        categoryId: value.subcategoryId || value.mainCategoryId || null,
        search: value.search.trim() || null,
        minPrice: value.minPrice,
        maxPrice: value.maxPrice,
        sort: value.sort || null,
        page: null,
      },
    });
  }

  clear() {
    this._router.navigate([], { relativeTo: this._route });
  }

  goToPage(page: number) {
    this._router.navigate([], {
      relativeTo: this._route,
      queryParams: { page: page > 1 ? page : null },
      queryParamsHandling: 'merge',
    });
  }

  private _fillForm(params: ParamMap, tree: ICategoryNode[]) {
    const categoryId = params.get('categoryId') ?? '';
    const parent = tree.find(
      (node) =>
        node.category._id === categoryId ||
        node.subcategories.some((sub) => sub._id === categoryId),
    );
    this.filterForm.patchValue({
      search: params.get('search') ?? '',
      mainCategoryId: parent?.category._id ?? '',
      subcategoryId: parent && parent.category._id !== categoryId ? categoryId : '',
      minPrice: toNumber(params.get('minPrice')) ?? null,
      maxPrice: toNumber(params.get('maxPrice')) ?? null,
      sort: params.get('sort') ?? '',
    });
  }
}
