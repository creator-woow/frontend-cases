import { Message } from 'entities/conversation';

export const enum ChatEventType {
  NewMessage = 'new-message',
  Typing = 'typing',
  Read = 'read',
}

export type ChatEvent =
  | { type: ChatEventType.NewMessage; message: Message }
  | { type: ChatEventType.Typing; conversationId: string; isTyping: boolean }
  | { type: ChatEventType.Read; conversationId: string };

export interface ChatTransport {
  send: (message: Message) => Promise<void>;
  subscribe: (listener: (event: ChatEvent) => void) => () => void;
  setConnected: (isConnected: boolean) => void;
}
