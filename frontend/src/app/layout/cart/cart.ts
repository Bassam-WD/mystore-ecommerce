import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { Observable, map } from 'rxjs';
import { ICartLine } from '../../core/models/cart.model';
import { AuthService } from '../../core/services/auth-service';
import { CartService } from '../../core/services/cart-service';
import { getCartIssue } from '../../core/utils/cart-issue';
import { getErrorMessage } from '../../core/utils/error-message';
import { ImageUrlPipe } from '../../core/utils/image-url-pipe';
import { PricePipe } from '../../core/utils/price-pipe';

@Component({
  imports: [RouterLink, ImageUrlPipe, PricePipe],
  selector: 'app-cart',
  styleUrl: './cart.css',
  templateUrl: './cart.html',
})
export class Cart {
  private _cartService = inject(CartService);
  private _authService = inject(AuthService);
  private _router = inject(Router);

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  actionError = signal('');
  isBusy = signal(false);
  lines = signal<ICartLine[]>([]);

  role = toSignal(this._authService.getUserData().pipe(map((user) => user?.role ?? null)), {
    initialValue: null,
  });
  isLoggedIn = computed(() => this.role() === 'User');
  isAdmin = computed(() => this.role() === 'Admin');
  total = computed(() => this.lines().reduce((sum, line) => sum + line.price * line.quantity, 0));
  canCheckout = computed(
    () => this.lines().length > 0 && this.lines().every((line) => !line.issue),
  );

  constructor() {
    this._cartService
      .getCart()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (lines) => {
          this.lines.set(lines);
          this.status.set('ready');
        },
        error: (err: unknown) => {
          this.errorMessage.set(getErrorMessage(err));
          this.status.set('error');
        },
      });
  }

  changeQuantity(line: ICartLine, quantity: number) {
    this._run(this._cartService.updateQuantity(line.productId, quantity), () =>
      this.lines.update((lines) =>
        lines.map((item) =>
          item.productId === line.productId
            ? { ...item, quantity, issue: getCartIssue(item.isAvailable, item.stock, quantity) }
            : item,
        ),
      ),
    );
  }

  remove(line: ICartLine) {
    this._run(this._cartService.removeItem(line.productId), () =>
      this.lines.update((lines) => lines.filter((item) => item.productId !== line.productId)),
    );
  }

  clear() {
    if (confirm('Remove all items from your cart?')) {
      this._run(this._cartService.clearCart(), () => this.lines.set([]));
    }
  }

  checkout() {
    if (this.isLoggedIn()) {
      this._router.navigate(['/checkout']);
    } else {
      this._router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' } });
    }
  }

  private _run(request: Observable<void>, onSuccess: () => void) {
    this.isBusy.set(true);
    this.actionError.set('');
    request.subscribe({
      next: () => {
        onSuccess();
        this.isBusy.set(false);
      },
      error: (err: unknown) => {
        this.actionError.set(getErrorMessage(err));
        this.isBusy.set(false);
      },
    });
  }
}
