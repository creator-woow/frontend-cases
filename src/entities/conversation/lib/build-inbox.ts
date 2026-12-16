import { Nullable } from 'shared/types';

import { Conversation, Message } from '../types';

export const enum InboxFilter {
  All = 'all',
  Unread = 'unread',
}

export interface InboxItem {
  conversation: Conversation;
  lastMessage?: Message;
}

interface BuildInboxParams {
  conversations: Record<string, Conversation>;
  messages: Record<string, Message[]>;
  search?: string;
  filter?: InboxFilter;
  activeId?: Nullable<string>;
}

const isMatching = (
  { name, repair }: Conversation,
  messages: Message[],
  query: string,
) =>
  [name, repair.bike, repair.number, ...messages.map(({ text }) => text)].some(
    (value) => value.toLowerCase().includes(query),
  );

export const buildInbox = ({
  conversations,
  messages,
  search = '',
  filter = InboxFilter.All,
  activeId = null,
}: BuildInboxParams): InboxItem[] => {
  const query = search.trim().toLowerCase();

  return Object.values(conversations)
    .filter(
      ({ id, unreadCount }) =>
        filter === InboxFilter.All || unreadCount > 0 || id === activeId,
    )
    .filter((conversation) =>
      isMatching(conversation, messages[conversation.id] ?? [], query),
    )
    .map((conversation) => ({
      conversation,
      lastMessage: messages[conversation.id]?.at(-1),
    }))
    .sort(
      (a, b) => (b.lastMessage?.sentAt ?? 0) - (a.lastMessage?.sentAt ?? 0),
    );
};
