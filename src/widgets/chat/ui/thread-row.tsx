import { FC, Ref } from 'react';

import { formatDay, ThreadItem, ThreadItemKind } from 'entities/conversation';

import { MessageGroup } from './message-group';

interface ThreadRowProps {
  item: ThreadItem;
  unreadRef: Ref<HTMLDivElement>;
}

export const ThreadRow: FC<ThreadRowProps> = ({ item, unreadRef }) => {
  switch (item.kind) {
    case ThreadItemKind.Day:
      return (
        <p className='self-center py-1 text-sm text-foreground-secondary'>
          {formatDay(item.time)}
        </p>
      );
    case ThreadItemKind.Unread:
      return (
        <div
          ref={unreadRef}
          className='flex items-center gap-3 py-1 text-sm font-medium before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border'
        >
          New messages
        </div>
      );
    case ThreadItemKind.Group:
      return <MessageGroup author={item.author} messages={item.messages} />;
  }
};
