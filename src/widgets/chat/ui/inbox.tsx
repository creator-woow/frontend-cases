'use client';

import { FC, useState } from 'react';
import Link from 'next/link';

import { buildInbox, InboxFilter } from 'entities/conversation';
import { RoutingPath, SOURCE_URL } from 'shared/config';
import { SearchIcon } from 'shared/icons';
import { Nullable } from 'shared/types';
import { clsx } from 'shared/lib';
import { Input, Segmented, Switch } from 'shared/ui';

import { changeConnection, useChat } from '../lib/chat-store';
import { ConversationItem } from './conversation-item';

const FILTERS = [
  { label: 'All', value: InboxFilter.All },
  { label: 'Unread', value: InboxFilter.Unread },
];

interface InboxProps {
  activeId: Nullable<string>;
}

export const Inbox: FC<InboxProps> = ({ activeId }) => {
  const { conversations, messages, isConnected } = useChat();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(InboxFilter.All);

  const items = buildInbox({
    conversations,
    messages,
    search,
    filter,
    activeId,
  });

  return (
    <nav
      aria-label='Conversations'
      className={clsx(
        'w-full shrink-0 flex-col border-solid bg-background md:flex md:w-80 md:border-r lg:w-96',
        activeId ? 'hidden' : 'flex',
      )}
    >
      <div className='flex justify-between gap-3 bg-ground px-4 py-2.5 text-sm font-medium'>
        <Link href={RoutingPath.Root}>Danil Ekkert, all work</Link>
        <a href={`${SOURCE_URL}/widgets/chat`}>Source code</a>
      </div>
      <div className='flex flex-col gap-3 p-4'>
        <h1 className='text-2xl font-bold tracking-tight'>
          Bike workshop inbox
        </h1>
        <Input
          aria-label='Search conversations'
          placeholder='Search name, bike or message'
          prefix={<SearchIcon className='text-foreground-secondary' />}
          allowClear
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Segmented
          block
          options={FILTERS}
          value={filter}
          onChange={setFilter}
        />
      </div>
      <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain'>
        {items.length > 0 ? (
          <ul>
            {items.map(({ conversation, lastMessage }) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                lastMessage={lastMessage}
                isActive={conversation.id === activeId}
              />
            ))}
          </ul>
        ) : (
          <p className='px-4 py-10 text-center text-foreground-secondary'>
            {search.trim()
              ? `Nothing found for “${search.trim()}”.`
              : 'No unread messages.'}
          </p>
        )}
      </div>
      <label className='flex cursor-pointer items-center justify-between gap-3 border-t border-solid px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3'>
        <span>Pretend the connection is lost</span>
        <Switch
          checked={!isConnected}
          onChange={(isOffline) => changeConnection(!isOffline)}
        />
      </label>
    </nav>
  );
};
