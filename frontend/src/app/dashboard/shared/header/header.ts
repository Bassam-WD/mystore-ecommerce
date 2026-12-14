import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  private _authService = inject(AuthService);
  private _router = inject(Router);

  readonly navLinks = [
    { path: '/dashboard/home', label: 'Home' },
    { path: '/dashboard/orders', label: 'Orders' },
    { path: '/dashboard/products', label: 'Products' },
    { path: '/dashboard/categories', label: 'Categories' },
    { path: '/dashboard/reports', label: 'Reports' },
    { path: '/dashboard/testimonials', label: 'Testimonials' },
    { path: '/dashboard/messages', label: 'Messages' },
    { path: '/dashboard/faqs', label: 'FAQ' },
    { path: '/dashboard/terms', label: 'Terms' },
    { path: '/dashboard/privacy', label: 'Privacy' },
    { path: '/dashboard/settings', label: 'Settings' },
  ];

  menuOpen = signal(false);
  user = toSignal(this._authService.getUserData(), { initialValue: null });

  toggleMenu() {
    this.menuOpen.update((open) => !open);
  }

  closeMenu() {
    this.menuOpen.set(false);
  }

  logout() {
    this._authService.logout();
    this._router.navigate(['/login']);
  }
}
