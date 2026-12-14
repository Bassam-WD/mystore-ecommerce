import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, catchError, switchMap, tap } from 'rxjs';
import { IMessage, MessageStatus } from '../../../core/models/message.model';
import { MessageService } from '../../../core/services/message-service';
import { getErrorMessage } from '../../../core/utils/error-message';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-message-details',
  styleUrl: './message-details.css',
  templateUrl: './message-details.html',
})
export class MessageDetails {
  private _messageService = inject(MessageService);
  private _route = inject(ActivatedRoute);

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  actionError = signal('');
  isBusy = signal(false);
  message = signal<IMessage | null>(null);

  constructor() {
    this._route.paramMap
      .pipe(
        tap(() => this.status.set('loading')),
        switchMap((params) =>
          this._messageService.getMessageById(params.get('id') ?? '').pipe(
            tap((res) => {
              this.message.set(res.data);
              this.status.set('ready');
              if (res.data.status === 'unread') {
                this.setStatus(res.data, 'read');
              }
            }),
            catchError((err: unknown) => {
              this.errorMessage.set(getErrorMessage(err));
              this.status.set('error');
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  setStatus(message: IMessage, status: MessageStatus) {
    this.isBusy.set(true);
    this.actionError.set('');
    this._messageService.updateMessageStatus(message._id, status).subscribe({
      next: () => {
        this.message.set({ ...message, status });
        this.isBusy.set(false);
      },
      error: (err: unknown) => {
        this.actionError.set(getErrorMessage(err));
        this.isBusy.set(false);
      },
    });
  }
}
