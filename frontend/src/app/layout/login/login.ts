import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ILoginData } from '../../core/models/auth.model';
import { AuthService } from '../../core/services/auth-service';
import { getErrorMessage } from '../../core/utils/error-message';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private _authService = inject(AuthService);

  isSubmitting = signal(false);
  errorMessage = signal('');

  onSubmit(loginForm: NgForm) {
    if (loginForm.invalid) {
      loginForm.form.markAllAsTouched();
      return;
    }
    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this._authService.login(loginForm.value as ILoginData).subscribe({
      error: (err: unknown) => {
        this.errorMessage.set(getErrorMessage(err));
        this.isSubmitting.set(false);
      },
    });
  }
}
