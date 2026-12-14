import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IAdminTestimonial } from '../../core/models/testimonial.model';
import { TestimonialService } from '../../core/services/testimonial-service';
import { getErrorMessage } from '../../core/utils/error-message';

type TestimonialFilter = 'pending' | 'approved' | 'all';

@Component({
  imports: [DatePipe],
  selector: 'app-testimonials',
  styleUrl: './testimonials.css',
  templateUrl: './testimonials.html',
})
export class Testimonials {
  private _testimonialService = inject(TestimonialService);

  readonly filters: { value: TestimonialFilter; label: string }[] = [
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'all', label: 'All' },
  ];

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  actionError = signal('');
  busyId = signal<string | null>(null);
  filter = signal<TestimonialFilter>('pending');
  testimonials = signal<IAdminTestimonial[]>([]);

  visibleTestimonials = computed(() => {
    const filter = this.filter();
    return this.testimonials().filter(
      (testimonial) => filter === 'all' || testimonial.isApproved === (filter === 'approved'),
    );
  });

  constructor() {
    this._testimonialService
      .getAdminTestimonials()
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

  setApproval(testimonial: IAdminTestimonial, isApproved: boolean) {
    this.busyId.set(testimonial._id);
    this.actionError.set('');
    this._testimonialService.setApproval(testimonial._id, isApproved).subscribe({
      next: () => {
        this.testimonials.update((items) =>
          items.map((item) => (item._id === testimonial._id ? { ...item, isApproved } : item)),
        );
        this.busyId.set(null);
      },
      error: (err: unknown) => {
        this.actionError.set(getErrorMessage(err));
        this.busyId.set(null);
      },
    });
  }
}
