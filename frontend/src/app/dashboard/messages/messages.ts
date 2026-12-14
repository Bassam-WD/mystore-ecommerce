import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, RouterLink } from '@angular/router';
import { EMPTY, catchError, switchMap, tap } from 'rxjs';
import { IMessage, MessageStatus } from '../../core/models/message.model';
import { MessageService } from '../../core/services/message-service';
import { getErrorMessage } from '../../core/utils/error-message';

const messageStatuses: MessageStatus[] = ['unread', 'read'];

function readStatus(params: ParamMap): MessageStatus | null {
  const status = params.get('status');
  return messageStatuses.find((item) => item === status) ?? null;
}

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-messages',
  styleUrl: './messages.css',
  templateUrl: './messages.html',
})
export class Messages {
  private _messageService = inject(MessageService);
  private _route = inject(ActivatedRoute);

  readonly filters: { value: MessageStatus | null; label: string }[] = [
    { value: null, label: 'All' },
    { value: 'unread', label: 'Unread' },
    { value: 'read', label: 'Read' },
  ];

  status = signal<'loading' | 'ready' | 'error'>('loading');
  errorMessage = signal('');
  selectedStatus = signal<MessageStatus | null>(null);
  messages = signal<IMessage[]>([]);

  constructor() {
    this._route.queryParamMap
      .pipe(
        tap((params) => {
          this.selectedStatus.set(readStatus(params));
          this.status.set('loading');
        }),
        switchMap((params) =>
          this._messageService.getMessages(readStatus(params)).pipe(
            tap((res) => {
              this.messages.set(res.data);
              this.status.set('ready');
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
}
