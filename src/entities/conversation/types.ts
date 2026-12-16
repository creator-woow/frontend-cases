export const enum Author {
  Me = 'me',
  Them = 'them',
}

export const enum MessageStatus {
  Sending = 'sending',
  Sent = 'sent',
  Read = 'read',
  Failed = 'failed',
}

export const enum RepairStage {
  Waiting = 'waiting',
  InRepair = 'in-repair',
  Ready = 'ready',
  Collected = 'collected',
}

export interface Message {
  id: string;
  conversationId: string;
  author: Author;
  text: string;
  sentAt: number;
  status: MessageStatus;
}

export interface Repair {
  number: string;
  bike: string;
  work: string[];
  stage: RepairStage;
  due: string;
  price: string;
}

export interface Conversation {
  id: string;
  name: string;
  isOnline: boolean;
  isTyping: boolean;
  unreadCount: number;
  draft: string;
  repair: Repair;
}
