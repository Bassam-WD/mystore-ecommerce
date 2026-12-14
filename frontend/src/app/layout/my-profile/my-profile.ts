import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { IProfile } from '../../core/models/auth.model';
import { AuthService } from '../../core/services/auth-service';
import { getErrorMessage } from '../../core/utils/error-message';

@Component({
  imports: [RouterLink],
  selector: 'app-my-profile',
  styleUrl: './my-profile.css',
  templateUrl: './my-profile.html',
})
export class MyProfile {
  private _authService = inject(AuthService);

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  profile = signal<IProfile | null>(null);

  constructor() {
    this._authService
      .getProfile()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (res) => {
          this.profile.set(res.data.user);
          this.status.set('ready');
        },
        error: (err: unknown) => {
          this.errorMessage.set(getErrorMessage(err));
          this.status.set('error');
        },
      });
  }
}
