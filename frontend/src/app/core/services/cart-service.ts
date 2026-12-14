import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  BehaviorSubject,
  Observable,
  catchError,
  concatMap,
  forkJoin,
  from,
  map,
  of,
  switchMap,
  tap,
  toArray,
} from 'rxjs';
import { env } from '../../../../environment/env';
import {
  ICartItem,
  ICartLine,
  ICartMutationRes,
  ICartRes,
  IGuestCartItem,
  IPriceChange,
} from '../models/cart.model';
import { IProduct } from '../models/product.model';
import { getCartIssue } from '../utils/cart-issue';
import { AuthService } from './auth-service';
import { ProductService } from './product-service';

@Service()
export class CartService {
  private _http = inject(HttpClient);
  private _authService = inject(AuthService);
  private _productService = inject(ProductService);
  private _apiURL = env.apiURL + 'cart';
  private _storageKey = 'guestCart';
  private _count = new BehaviorSubject(0);

  constructor() {
    this._authService
      .getUserData()
      .pipe(
        switchMap((user) =>
          user?.role === 'User' ? this._loadServerCount() : of(this._guestCount()),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((count) => this._count.next(count));
  }

  getCartCount() {
    return this._count.asObservable();
  }

  getCart(): Observable<ICartLine[]> {
    return this._isCustomer() ? this._getServerCart() : this._getGuestCart();
  }

  addItem(product: IProduct, quantity: number): Observable<void> {
    if (this._isCustomer()) {
      return this._http
        .post<ICartMutationRes>(this._apiURL, { productId: product._id, quantity })
        .pipe(this._updateServerCount());
    }
    const items = this._readGuest();
    const existing = items.find((item) => item.productId === product._id);
    if (existing) {
      existing.quantity = Math.min(existing.quantity + quantity, product.qty);
    } else {
      items.push({
        productId: product._id,
        slug: product.slug,
        name: product.name,
        image: product.images[0] ?? '',
        price: product.price,
        quantity,
      });
    }
    this._writeGuest(items);
    return of(undefined);
  }

  updateQuantity(productId: string, quantity: number): Observable<void> {
    if (this._isCustomer()) {
      return this._http
        .patch<ICartMutationRes>(`${this._apiURL}/${productId}`, { quantity })
        .pipe(this._updateServerCount());
    }
    this._writeGuest(
      this._readGuest().map((item) =>
        item.productId === productId ? { ...item, quantity } : item,
      ),
    );
    return of(undefined);
  }

  removeItem(productId: string): Observable<void> {
    if (this._isCustomer()) {
      return this._http
        .delete<ICartMutationRes>(`${this._apiURL}/${productId}`)
        .pipe(this._updateServerCount());
    }
    this._writeGuest(this._readGuest().filter((item) => item.productId !== productId));
    return of(undefined);
  }

  clearCart(): Observable<void> {
    if (this._isCustomer()) {
      return this._http.delete<ICartMutationRes>(this._apiURL).pipe(this._updateServerCount());
    }
    this._writeGuest([]);
    return of(undefined);
  }

  private _isCustomer() {
    return this._authService.checkIfLogedInWithRole('User');
  }

  private _updateServerCount() {
    return (source: Observable<ICartMutationRes>) =>
      source.pipe(
        tap((res) => this._count.next(this._countItems(res.data.items))),
        map(() => undefined),
      );
  }

  private _countItems(items: { quantity: number }[]) {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }

  private _loadServerCount() {
    return this._syncGuestCart().pipe(
      switchMap(() => this._http.get<ICartRes>(this._apiURL)),
      map((res) => this._countItems(res.data.items)),
      catchError(() => of(0)),
    );
  }

  private _syncGuestCart() {
    return from(this._readGuest()).pipe(
      concatMap((item) =>
        this._http
          .post<ICartMutationRes>(this._apiURL, {
            productId: item.productId,
            quantity: item.quantity,
          })
          .pipe(catchError(() => of(null))),
      ),
      toArray(),
      tap(() => localStorage.removeItem(this._storageKey)),
    );
  }

  private _getServerCart() {
    return this._http.get<ICartRes>(this._apiURL).pipe(
      tap((res) => this._count.next(this._countItems(res.data.items))),
      map((res) => res.data.items.map((item) => this._toServerLine(item, res.priceChanges ?? []))),
    );
  }

  private _toServerLine(item: ICartItem, changes: IPriceChange[]): ICartLine {
    const product = item.product;
    const change = changes.find((entry) => entry.productId === product._id);
    const isAvailable = product.isAvailable && !product.isDeleted;
    return {
      productId: product._id,
      slug: product.slug,
      name: product.name,
      image: product.images[0] ?? '',
      price: product.price,
      quantity: item.quantity,
      stock: product.qty,
      isAvailable,
      issue: getCartIssue(isAvailable, product.qty, item.quantity),
      isPriceChanged: !!change,
      oldPrice: change?.oldPrice ?? product.price,
      newPrice: change?.newPrice ?? product.price,
    };
  }

  private _getGuestCart() {
    const items = this._readGuest();
    if (!items.length) {
      return of<ICartLine[]>([]);
    }
    return forkJoin(
      items.map((item) =>
        this._productService.getProductBySlug(item.slug).pipe(
          map((res) => res.data),
          catchError(() => of(null)),
        ),
      ),
    ).pipe(
      map((products) => items.map((item, index) => this._toGuestLine(item, products[index]))),
      tap((lines) =>
        this._writeGuest(
          lines.map((line, index) => ({
            ...items[index],
            price: line.price,
            quantity: line.quantity,
          })),
        ),
      ),
    );
  }

  private _toGuestLine(item: IGuestCartItem, product: IProduct | null): ICartLine {
    if (!product) {
      return {
        productId: item.productId,
        slug: item.slug,
        name: item.name,
        image: item.image,
        price: item.price,
        quantity: item.quantity,
        stock: 0,
        isAvailable: false,
        issue: getCartIssue(false, 0, item.quantity),
        isPriceChanged: false,
        oldPrice: item.price,
        newPrice: item.price,
      };
    }
    const quantity = product.qty > 0 ? Math.min(item.quantity, product.qty) : item.quantity;
    return {
      productId: item.productId,
      slug: item.slug,
      name: product.name,
      image: product.images[0] ?? item.image,
      price: product.price,
      quantity,
      stock: product.qty,
      isAvailable: product.isAvailable,
      issue: getCartIssue(product.isAvailable, product.qty, quantity),
      isPriceChanged: product.price !== item.price,
      oldPrice: item.price,
      newPrice: product.price,
    };
  }

  private _readGuest(): IGuestCartItem[] {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(this._storageKey) ?? '[]');
      return Array.isArray(stored) ? (stored as IGuestCartItem[]) : [];
    } catch {
      return [];
    }
  }

  private _writeGuest(items: IGuestCartItem[]) {
    localStorage.setItem(this._storageKey, JSON.stringify(items));
    this._count.next(this._countItems(items));
  }

  private _guestCount() {
    return this._countItems(this._readGuest());
  }
}
