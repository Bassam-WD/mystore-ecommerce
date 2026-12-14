import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { IFaq } from '../../core/models/faq.model';
import { FaqService } from '../../core/services/faq-service';
import { getErrorMessage } from '../../core/utils/error-message';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-faqs',
  styleUrl: './faqs.css',
  templateUrl: './faqs.html',
})
export class Faqs {
  private _faqService = inject(FaqService);
  private _formBuilder = inject(NonNullableFormBuilder);

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  actionError = signal('');
  isBusy = signal(false);
  faqs = signal<IFaq[]>([]);
  editingId = signal<string | null>(null);

  addForm = this._createForm();
  editForm = this._createForm();

  constructor() {
    this._load();
  }

  add() {
    if (this.addForm.invalid) {
      this.addForm.markAllAsTouched();
      return;
    }
    this._run(this._faqService.createFaq(this._trimmed(this.addForm.getRawValue())), () =>
      this.addForm.reset(),
    );
  }

  startEdit(faq: IFaq) {
    this.actionError.set('');
    this.editingId.set(faq._id);
    this.editForm.reset({ question: faq.question, answer: faq.answer });
  }

  cancelEdit() {
    this.editingId.set(null);
  }

  save(faq: IFaq) {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    this._run(this._faqService.updateFaq(faq._id, this._trimmed(this.editForm.getRawValue())), () =>
      this.editingId.set(null),
    );
  }

  delete(faq: IFaq) {
    if (!confirm('Delete this question?')) {
      return;
    }
    this._run(this._faqService.deleteFaq(faq._id));
  }

  private _createForm() {
    return this._formBuilder.group({
      question: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(200)]],
      answer: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(1000)]],
    });
  }

  private _trimmed(value: { question: string; answer: string }) {
    return { question: value.question.trim(), answer: value.answer.trim() };
  }

  private _run(request: Observable<unknown>, onSuccess?: () => void) {
    this.isBusy.set(true);
    this.actionError.set('');
    request.subscribe({
      next: () => {
        onSuccess?.();
        this._load();
      },
      error: (err: unknown) => {
        this.actionError.set(getErrorMessage(err));
        this.isBusy.set(false);
      },
    });
  }

  private _load() {
    this._faqService.getFaqs().subscribe({
      next: (res) => {
        this.faqs.set(res.data);
        this.status.set('ready');
        this.isBusy.set(false);
      },
      error: (err: unknown) => {
        this.errorMessage.set(getErrorMessage(err));
        this.status.set('error');
        this.isBusy.set(false);
      },
    });
  }
}
