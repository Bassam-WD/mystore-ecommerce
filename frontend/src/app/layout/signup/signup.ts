import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ICanDeactivate } from '../../core/models/canDeactivate.model';
import { AuthService } from '../../core/services/auth-service';
import { getErrorMessage } from '../../core/utils/error-message';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-signup',
  styleUrl: './signup.css',
  templateUrl: './signup.html',
})
export class Signup implements ICanDeactivate {
  private _authService = inject(AuthService);
  private _router = inject(Router);
  private _formBuilder = inject(NonNullableFormBuilder);

  isSubmitting = signal(false);
  errorMessage = signal('');

  signupForm = this._formBuilder.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  canDeactivate() {
    if (this.signupForm.dirty) {
      return confirm('You have unsaved changes. Leave this page?');
    }
    return true;
  }

  onSubmit() {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }
    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this._authService.register(this.signupForm.getRawValue()).subscribe({
      next: () => {
        this.signupForm.markAsPristine();
        this._router.navigate(['/login']);
      },
      error: (err: unknown) => {
        this.errorMessage.set(getErrorMessage(err));
        this.isSubmitting.set(false);
      },
    });
  }
}
