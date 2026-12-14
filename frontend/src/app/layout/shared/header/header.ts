import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../../core/services/auth-service';
import { CartService } from '../../../core/services/cart-service';
import { CategoryService } from '../../../core/services/category-service';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  private _authService = inject(AuthService);
  private _categoryService = inject(CategoryService);
  private _cartService = inject(CartService);
  private _router = inject(Router);

  menuOpen = signal(false);
  cartCount = toSignal(this._cartService.getCartCount(), { initialValue: 0 });
  user = toSignal(this._authService.getUserData(), { initialValue: null });
  navCategories = toSignal(this._categoryService.getCategoryTree().pipe(catchError(() => of([]))), {
    initialValue: [],
  });

  toggleMenu() {
    this.menuOpen.update((open) => !open);
  }

  closeMenu() {
    this.menuOpen.set(false);
  }

  logout() {
    this._authService.logout();
    this.closeMenu();
    this._router.navigate(['/']);
  }
}
