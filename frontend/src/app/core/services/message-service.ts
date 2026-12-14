import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { env } from '../../../../environment/env';
import { IMessage, IMessageData, MessageStatus } from '../models/message.model';
import { IListRes, IRes } from '../models/response.model';

@Service()
export class MessageService {
  private _http = inject(HttpClient);
  private _apiURL = env.apiURL + 'messages';

  sendMessage(message: IMessageData) {
    return this._http.post<{ message: string }>(this._apiURL, message);
  }

  getMessages(status: MessageStatus | null) {
    const params: Record<string, string> = status ? { status } : {};
    return this._http.get<IListRes<IMessage>>(this._apiURL, { params });
  }

  getMessageById(id: string) {
    return this._http.get<IRes<IMessage>>(`${this._apiURL}/${id}`);
  }

  updateMessageStatus(id: string, status: MessageStatus) {
    return this._http.patch<{ message: string }>(`${this._apiURL}/${id}/status`, { status });
  }
}
