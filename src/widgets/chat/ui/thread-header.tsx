import { FC } from 'react';
import Link from 'next/link';

import { Avatar, Conversation } from 'entities/conversation';
import { RoutingPath } from 'shared/config';
import { BackIcon } from 'shared/icons';
import { Button, ButtonColor, ButtonVariant } from 'shared/ui';

interface ThreadHeaderProps {
  conversation: Conversation;
  isRepairOpen: boolean;
  onRepairToggle: () => void;
}

export const ThreadHeader: FC<ThreadHeaderProps> = ({
  conversation: { name, isOnline, repair },
  isRepairOpen,
  onRepairToggle,
}) => (
  <header className='flex items-center gap-3 border-b border-solid bg-background py-2.5 pl-1 pr-3 md:px-5'>
    <Link
      href={RoutingPath.Chat}
      aria-label='Back to conversations'
      className='-mr-2 grid size-11 shrink-0 place-items-center md:hidden'
    >
      <BackIcon />
    </Link>
    <Avatar name={name} isOnline={isOnline} />
    <div className='min-w-0 flex-1'>
      <h2 className='truncate text-lg font-semibold leading-6'>{name}</h2>
      <p className='truncate text-sm text-foreground-secondary'>
        {repair.bike}
      </p>
    </div>
    <Button
      className='xl:hidden'
      variant={ButtonVariant.Outlined}
      color={ButtonColor.Default}
      onClick={onRepairToggle}
    >
      {isRepairOpen ? 'Hide repair' : 'Repair'}
    </Button>
  </header>
);
