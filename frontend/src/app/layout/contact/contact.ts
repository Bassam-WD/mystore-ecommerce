import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ICanDeactivate } from '../../core/models/canDeactivate.model';
import { MessageService } from '../../core/services/message-service';
import { getErrorMessage } from '../../core/utils/error-message';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-contact',
  styleUrl: './contact.css',
  templateUrl: './contact.html',
})
export class Contact implements ICanDeactivate {
  private _messageService = inject(MessageService);
  private _formBuilder = inject(NonNullableFormBuilder);

  isSubmitting = signal(false);
  errorMessage = signal('');
  isSent = signal(false);

  contactForm = this._formBuilder.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
  });

  canDeactivate() {
    if (this.contactForm.dirty) {
      return confirm('You have unsaved changes. Leave this page?');
    }
    return true;
  }

  onSubmit() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }
    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this.isSent.set(false);
    this._messageService.sendMessage(this.contactForm.getRawValue()).subscribe({
      next: () => {
        this.contactForm.reset();
        this.isSent.set(true);
        this.isSubmitting.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(getErrorMessage(err));
        this.isSubmitting.set(false);
      },
    });
  }
}
