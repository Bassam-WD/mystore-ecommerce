import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin-guard';
import { canDeactivateGuard } from './core/guards/can-deactivate-guard';
import { matchGuard } from './core/guards/match-guard';
import { Cart } from './layout/cart/cart';
import { Contact } from './layout/contact/contact';
import { ContentPage } from './layout/content-page/content-page';
import { Dashboard } from './dashboard/dashboard';
import { Faq } from './layout/faq/faq';
import { Home } from './layout/home/home';
import { Layout } from './layout/layout';
import { Login } from './layout/login/login';
import { ProductDetails } from './layout/products/product-details/product-details';
import { Products } from './layout/products/products';
import { Signup } from './layout/signup/signup';
import { NotFound } from './not-found/not-found';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: Home },
      { path: 'products-list', component: Products },
      { path: 'products-list/:slug', component: ProductDetails },
      {
        path: 'my-profile',
        loadComponent: () => import('./layout/my-profile/my-profile').then((c) => c.MyProfile),
        canMatch: [matchGuard],
      },
      { path: 'cart', component: Cart },
      {
        path: 'checkout',
        loadComponent: () => import('./layout/checkout/checkout').then((c) => c.Checkout),
        canMatch: [matchGuard],
      },
      {
        path: 'orders',
        loadComponent: () => import('./layout/orders/orders').then((c) => c.Orders),
        canMatch: [matchGuard],
      },
      {
        path: 'orders/:id',
        loadComponent: () =>
          import('./layout/orders/order-details/order-details').then((c) => c.OrderDetails),
        canMatch: [matchGuard],
      },
      { path: 'login', component: Login },
      { path: 'signup', component: Signup, canDeactivate: [canDeactivateGuard] },
      { path: 'faq', component: Faq },
      { path: 'contact', component: Contact, canDeactivate: [canDeactivateGuard] },
      {
        path: 'privacy',
        component: ContentPage,
        data: { page: 'privacy', title: 'Privacy policy' },
      },
      {
        path: 'terms',
        component: ContentPage,
        data: { page: 'terms', title: 'Terms and conditions' },
      },
    ],
  },
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      {
        path: 'home',
        loadComponent: () => import('./dashboard/home/home').then((c) => c.Home),
      },
      {
        path: 'orders',
        loadComponent: () => import('./dashboard/orders/orders').then((c) => c.Orders),
      },
      {
        path: 'orders/:id',
        loadComponent: () =>
          import('./dashboard/orders/order-details/order-details').then((c) => c.OrderDetails),
      },
      {
        path: 'products',
        loadComponent: () => import('./dashboard/products/products').then((c) => c.Products),
      },
      {
        path: 'products/new',
        loadComponent: () =>
          import('./dashboard/products/product-form/product-form').then((c) => c.ProductForm),
        canDeactivate: [canDeactivateGuard],
      },
      {
        path: 'products/:slug/edit',
        loadComponent: () =>
          import('./dashboard/products/product-form/product-form').then((c) => c.ProductForm),
        canDeactivate: [canDeactivateGuard],
      },
      {
        path: 'categories',
        loadComponent: () => import('./dashboard/categories/categories').then((c) => c.Categories),
      },
      {
        path: 'testimonials',
        loadComponent: () =>
          import('./dashboard/testimonials/testimonials').then((c) => c.Testimonials),
      },
      {
        path: 'messages',
        loadComponent: () => import('./dashboard/messages/messages').then((c) => c.Messages),
      },
      {
        path: 'messages/:id',
        loadComponent: () =>
          import('./dashboard/messages/message-details/message-details').then(
            (c) => c.MessageDetails,
          ),
      },
      {
        path: 'faqs',
        loadComponent: () => import('./dashboard/faqs/faqs').then((c) => c.Faqs),
      },
      {
        path: 'terms',
        loadComponent: () =>
          import('./dashboard/content-editor/content-editor').then((c) => c.ContentEditor),
        canDeactivate: [canDeactivateGuard],
        data: { page: 'terms', title: 'Terms and conditions' },
      },
      {
        path: 'privacy',
        loadComponent: () =>
          import('./dashboard/content-editor/content-editor').then((c) => c.ContentEditor),
        canDeactivate: [canDeactivateGuard],
        data: { page: 'privacy', title: 'Privacy policy' },
      },
      {
        path: 'settings',
        loadComponent: () => import('./dashboard/settings/settings').then((c) => c.Settings),
      },
      {
        path: 'reports',
        loadComponent: () => import('./dashboard/reports/reports').then((c) => c.Reports),
      },
    ],
  },
  { path: '**', component: NotFound },
];
