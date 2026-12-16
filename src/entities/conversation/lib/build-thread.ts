import { Nullable } from 'shared/types';

import { Author, Message } from '../types';
import { isSameDay } from './time';

const GROUP_WINDOW = 5 * 60 * 1000;

export const enum ThreadItemKind {
  Day = 'day',
  Unread = 'unread',
  Group = 'group',
}

export interface ThreadGroup {
  kind: ThreadItemKind.Group;
  id: string;
  author: Author;
  messages: Message[];
}

export type ThreadItem =
  | { kind: ThreadItemKind.Day; id: string; time: number }
  | { kind: ThreadItemKind.Unread; id: string }
  | ThreadGroup;

const canJoinGroup = (
  item: ThreadItem | undefined,
  { author, sentAt }: Message,
): item is ThreadGroup =>
  item?.kind === ThreadItemKind.Group &&
  item.author === author &&
  sentAt - item.messages[item.messages.length - 1].sentAt <= GROUP_WINDOW;

export const buildThread = (
  messages: Message[],
  firstUnreadId: Nullable<string>,
) => {
  const items: ThreadItem[] = [];

  messages.forEach((message, index) => {
    const prevMessage = messages[index - 1];
    const isNewDay =
      !prevMessage || !isSameDay(prevMessage.sentAt, message.sentAt);
    const isFirstUnread = message.id === firstUnreadId;
    const lastItem = items[items.length - 1];

    if (!isNewDay && !isFirstUnread && canJoinGroup(lastItem, message)) {
      lastItem.messages.push(message);
      return;
    }

    if (isNewDay)
      items.push({
        kind: ThreadItemKind.Day,
        id: `day-${message.id}`,
        time: message.sentAt,
      });

    if (isFirstUnread)
      items.push({ kind: ThreadItemKind.Unread, id: `unread-${message.id}` });

    items.push({
      kind: ThreadItemKind.Group,
      id: `group-${message.id}`,
      author: message.author,
      messages: [message],
    });
  });

  return items;
};
