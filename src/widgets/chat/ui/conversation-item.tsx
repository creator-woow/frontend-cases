import { FC } from 'react';
import Link from 'next/link';

import {
  Author,
  Avatar,
  formatListTime,
  InboxItem,
  MessageStatus,
} from 'entities/conversation';
import { RoutingPath } from 'shared/config';
import { clsx } from 'shared/lib';

interface ConversationItemProps extends InboxItem {
  isActive: boolean;
}

const Preview: FC<InboxItem> = ({ conversation, lastMessage }) => {
  const { isTyping, draft } = conversation;

  if (isTyping) return <span className='text-accent'>Typing…</span>;

  if (draft)
    return (
      <>
        <span className='text-destructive'>Draft: </span>
        {draft}
      </>
    );

  if (lastMessage?.status === MessageStatus.Failed)
    return (
      <span className='text-destructive'>Not sent: {lastMessage.text}</span>
    );

  return (
    <>
      {lastMessage?.author === Author.Me && 'You: '}
      {lastMessage?.text}
    </>
  );
};

export const ConversationItem: FC<ConversationItemProps> = ({
  conversation,
  lastMessage,
  isActive,
}) => {
  const { id, name, isOnline, unreadCount } = conversation;

  return (
    <li>
      <Link
        href={`${RoutingPath.Chat}?c=${id}`}
        aria-current={isActive ? 'page' : undefined}
        className={clsx(
          'flex items-center gap-3 px-4 py-3 no-underline -outline-offset-2',
          isActive ? 'bg-accent-light' : 'hover:bg-muted',
        )}
      >
        <Avatar name={name} isOnline={isOnline} />
        <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
          <span className='flex items-baseline justify-between gap-2'>
            <span className='truncate font-semibold'>{name}</span>
            {lastMessage && (
              <time className='shrink-0 text-sm tabular-nums text-foreground-secondary'>
                {formatListTime(lastMessage.sentAt)}
              </time>
            )}
          </span>
          <span className='flex items-center gap-2'>
            <span
              className={clsx(
                'min-w-0 flex-1 truncate text-[0.9375rem]',
                unreadCount > 0 ? 'font-medium' : 'text-foreground-secondary',
              )}
            >
              <Preview conversation={conversation} lastMessage={lastMessage} />
            </span>
            {unreadCount > 0 && (
              <span className='grid h-6 min-w-6 place-items-center rounded-full bg-accent px-1.5 text-xs font-bold tabular-nums text-background'>
                {unreadCount}
                <span className='sr-only'> unread</span>
              </span>
            )}
          </span>
        </span>
      </Link>
    </li>
  );
};
