import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { ISavedAddress } from '../../core/models/auth.model';
import { ICartLine } from '../../core/models/cart.model';
import { AuthService } from '../../core/services/auth-service';
import { CartService } from '../../core/services/cart-service';
import { OrderService } from '../../core/services/order-service';
import { getErrorMessage } from '../../core/utils/error-message';
import { PricePipe } from '../../core/utils/price-pipe';

@Component({
  imports: [ReactiveFormsModule, RouterLink, PricePipe],
  selector: 'app-checkout',
  styleUrl: './checkout.css',
  templateUrl: './checkout.html',
})
export class Checkout {
  private _cartService = inject(CartService);
  private _authService = inject(AuthService);
  private _orderService = inject(OrderService);
  private _router = inject(Router);
  private _formBuilder = inject(NonNullableFormBuilder);

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  submitError = signal('');
  isSubmitting = signal(false);
  lines = signal<ICartLine[]>([]);
  savedAddresses = signal<ISavedAddress[]>([]);

  addressChoice = new FormControl('new', { nonNullable: true });
  selectedAddressId = toSignal(this.addressChoice.valueChanges, { initialValue: 'new' });
  isNewAddress = computed(() => this.selectedAddressId() === 'new');

  total = computed(() => this.lines().reduce((sum, line) => sum + line.price * line.quantity, 0));
  hasIssues = computed(() => this.lines().some((line) => line.issue));

  checkoutForm = this._formBuilder.group({
    label: ['', [Validators.required, Validators.maxLength(30)]],
    address: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(200)]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{10,15}$/)]],
  });

  constructor() {
    this._loadCart();
    this._authService
      .getProfile()
      .pipe(
        map((res) => res.data.user.addresses ?? []),
        catchError(() => of<ISavedAddress[]>([])),
        takeUntilDestroyed(),
      )
      .subscribe((addresses) => {
        this.savedAddresses.set(addresses);
        const preferred = addresses.find((address) => address.isDefault) ?? addresses[0];
        if (preferred) {
          this.addressChoice.setValue(preferred._id);
        }
      });
  }

  onSubmit() {
    const shippingAddress = this._getShippingAddress();
    if (!shippingAddress || this.hasIssues() || !this.lines().length) {
      this.checkoutForm.markAllAsTouched();
      return;
    }
    this.isSubmitting.set(true);
    this.submitError.set('');
    this._orderService
      .createOrder({
        items: this.lines().map((line) => ({ product: line.productId, quantity: line.quantity })),
        shippingAddress,
      })
      .pipe(
        switchMap((res) =>
          this._cartService.clearCart().pipe(
            map(() => res.data),
            catchError(() => of(res.data)),
          ),
        ),
      )
      .subscribe({
        next: (order) => this._router.navigate(['/orders', order._id]),
        error: (err: unknown) => {
          this.submitError.set(getErrorMessage(err));
          this.isSubmitting.set(false);
          this._loadCart();
        },
      });
  }

  private _getShippingAddress() {
    if (this.isNewAddress()) {
      return this.checkoutForm.valid ? this.checkoutForm.getRawValue() : null;
    }
    const saved = this.savedAddresses().find((address) => address._id === this.selectedAddressId());
    return saved ? { label: saved.label, address: saved.address, phone: saved.phone } : null;
  }

  private _loadCart() {
    this._cartService.getCart().subscribe({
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
}
