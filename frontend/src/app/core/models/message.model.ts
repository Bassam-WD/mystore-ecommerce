export type MessageStatus = 'read' | 'unread';

export interface IMessageData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface IMessage extends IMessageData {
  _id: string;
  status: MessageStatus;
  createdAt: string;
}
