import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, catchError, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { IProduct, Season } from '../../../core/models/product.model';
import { CartService } from '../../../core/services/cart-service';
import { HomeService } from '../../../core/services/home-service';
import { ProductService } from '../../../core/services/product-service';
import { getErrorMessage } from '../../../core/utils/error-message';
import { ImageUrlPipe } from '../../../core/utils/image-url-pipe';
import { PricePipe } from '../../../core/utils/price-pipe';
import { getStockLabel } from '../../../core/utils/stock-label';

@Component({
  imports: [RouterLink, ImageUrlPipe, PricePipe],
  selector: 'app-product-details',
  styleUrl: './product-details.css',
  templateUrl: './product-details.html',
})
export class ProductDetails {
  private _productService = inject(ProductService);
  private _homeService = inject(HomeService);
  private _cartService = inject(CartService);
  private _route = inject(ActivatedRoute);

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  product = signal<IProduct | null>(null);
  currentSeason = signal<Season | null>(null);
  selectedImage = signal(0);
  quantity = signal(1);
  isAdding = signal(false);
  addedToCart = signal(false);
  cartError = signal('');

  stockLabel = computed(() => {
    const product = this.product();
    return product ? getStockLabel(product.qty) : null;
  });

  unavailableMessage = computed(() => {
    const product = this.product();
    if (!product) {
      return null;
    }
    if (!product.isAvailable) {
      return 'This product is currently unavailable.';
    }
    const season = this.currentSeason();
    if (season && product.season !== 'all' && product.season !== season) {
      return 'This product is out of season.';
    }
    return null;
  });

  canAddToCart = computed(() => {
    const product = this.product();
    return !!product && product.qty > 0 && !this.unavailableMessage();
  });

  constructor() {
    this._route.paramMap
      .pipe(
        tap(() => this.status.set('loading')),
        switchMap((params) =>
          forkJoin({
            product: this._productService.getProductBySlug(params.get('slug') ?? ''),
            season: this._homeService.getHome().pipe(
              map((res) => res.data.currentSeason),
              catchError(() => of(null)),
            ),
          }).pipe(
            tap(({ product, season }) => {
              this.product.set(product.data);
              this.currentSeason.set(season);
              this.selectedImage.set(0);
              this.quantity.set(1);
              this.addedToCart.set(false);
              this.cartError.set('');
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

  addToCart() {
    const product = this.product();
    if (!product || !this.canAddToCart()) {
      return;
    }
    this.isAdding.set(true);
    this.addedToCart.set(false);
    this.cartError.set('');
    this._cartService.addItem(product, this.quantity()).subscribe({
      next: () => {
        this.addedToCart.set(true);
        this.isAdding.set(false);
      },
      error: (err: unknown) => {
        this.cartError.set(getErrorMessage(err));
        this.isAdding.set(false);
      },
    });
  }

  decreaseQuantity() {
    this.quantity.update((value) => value - 1);
  }

  increaseQuantity() {
    this.quantity.update((value) => value + 1);
  }
}
