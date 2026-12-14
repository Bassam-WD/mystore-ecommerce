import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ITestimonial } from '../../../core/models/testimonial.model';
import { AuthService } from '../../../core/services/auth-service';
import { TestimonialService } from '../../../core/services/testimonial-service';
import { getErrorMessage } from '../../../core/utils/error-message';

@Component({
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
  selector: 'app-testimonials',
  styleUrl: './testimonials.css',
  templateUrl: './testimonials.html',
})
export class Testimonials {
  private _testimonialService = inject(TestimonialService);
  private _authService = inject(AuthService);
  private _formBuilder = inject(NonNullableFormBuilder);

  readonly stars = [1, 2, 3, 4, 5];

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  testimonials = signal<ITestimonial[]>([]);
  isSubmitting = signal(false);
  submitError = signal('');
  submitSuccess = signal(false);

  user = toSignal(this._authService.getUserData(), { initialValue: null });

  testimonialForm = this._formBuilder.group({
    rating: [0, [Validators.min(1), Validators.max(5)]],
    comment: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(500)]],
  });

  constructor() {
    this._testimonialService
      .getTestimonials()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (res) => {
          this.testimonials.set(res.data);
          this.status.set('ready');
        },
        error: (err: unknown) => {
          this.errorMessage.set(getErrorMessage(err));
          this.status.set('error');
        },
      });
  }

  onSubmit() {
    if (this.testimonialForm.invalid) {
      this.testimonialForm.markAllAsTouched();
      return;
    }
    this.isSubmitting.set(true);
    this.submitError.set('');
    this.submitSuccess.set(false);
    this._testimonialService.addTestimonial(this.testimonialForm.getRawValue()).subscribe({
      next: () => {
        this.testimonialForm.reset();
        this.submitSuccess.set(true);
        this.isSubmitting.set(false);
      },
      error: (err: unknown) => {
        this.submitError.set(getErrorMessage(err));
        this.isSubmitting.set(false);
      },
    });
  }
}
