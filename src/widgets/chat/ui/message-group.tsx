import { FC } from 'react';

import {
  Author,
  formatClock,
  Message,
  MessageStatus,
  ThreadGroup,
} from 'entities/conversation';
import { ReadIcon, SentIcon } from 'shared/icons';
import { clsx } from 'shared/lib';

import { retryMessage } from '../lib/chat-store';

const STATUS_LABELS: Record<MessageStatus, string> = {
  [MessageStatus.Sending]: 'Sending',
  [MessageStatus.Sent]: 'Sent',
  [MessageStatus.Read]: 'Read',
  [MessageStatus.Failed]: 'Not sent',
};

const ICON_SIZE = 16;

interface MessageProps {
  message: Message;
}

const Bubble: FC<MessageProps> = ({ message: { author, text, status } }) => (
  <p
    className={clsx(
      'w-fit max-w-full whitespace-pre-wrap rounded-2xl px-3.5 py-2 [overflow-wrap:anywhere]',
      author === Author.Me
        ? 'rounded-br-md bg-accent text-background'
        : 'rounded-bl-md border border-solid bg-background',
      status === MessageStatus.Sending && 'opacity-70',
    )}
  >
    {text}
  </p>
);

const RetryButton: FC<MessageProps> = ({ message }) => (
  <button
    type='button'
    className='cursor-pointer bg-transparent py-1.5 text-sm text-destructive'
    onClick={() => retryMessage(message)}
  >
    Not sent. <span className='font-semibold underline'>Try again</span>
  </button>
);

const GroupMeta: FC<MessageProps> = ({
  message: { author, sentAt, status },
}) => (
  <p className='flex items-center gap-1 text-xs tabular-nums text-foreground-secondary'>
    <time>{formatClock(sentAt)}</time>
    {author === Author.Me && (
      <>
        {status === MessageStatus.Read && <ReadIcon size={ICON_SIZE} />}
        {status === MessageStatus.Sent && <SentIcon size={ICON_SIZE} />}
        <span className={clsx(status !== MessageStatus.Sending && 'sr-only')}>
          {STATUS_LABELS[status]}
        </span>
      </>
    )}
  </p>
);

export const MessageGroup: FC<Pick<ThreadGroup, 'author' | 'messages'>> = ({
  author,
  messages,
}) => {
  const isMine = author === Author.Me;
  const lastMessage = messages[messages.length - 1];

  return (
    <div
      className={clsx(
        'flex max-w-[85%] flex-col gap-1 lg:max-w-[70%]',
        isMine ? 'items-end self-end' : 'items-start self-start',
      )}
    >
      <span className='sr-only'>{isMine ? 'You' : 'Customer'}</span>
      {messages.map((message) => (
        <div
          key={message.id}
          className={clsx('flex max-w-full flex-col', isMine && 'items-end')}
        >
          <Bubble message={message} />
          {message.status === MessageStatus.Failed && (
            <RetryButton message={message} />
          )}
        </div>
      ))}
      {lastMessage.status !== MessageStatus.Failed && (
        <GroupMeta message={lastMessage} />
      )}
    </div>
  );
};
