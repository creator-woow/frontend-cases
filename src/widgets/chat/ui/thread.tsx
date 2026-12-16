'use client';

import { FC, useState } from 'react';

import {
  buildThread,
  Conversation,
  RepairDetails,
} from 'entities/conversation';
import { DownIcon } from 'shared/icons';

import { useChat } from '../lib/chat-store';
import { useThreadScroll } from '../lib/use-thread-scroll';
import { Composer } from './composer';
import { ThreadHeader } from './thread-header';
import { ThreadRow } from './thread-row';

interface ThreadProps {
  conversation: Conversation;
}

export const Thread: FC<ThreadProps> = ({ conversation }) => {
  const { id, name, isTyping, repair } = conversation;
  const { messages, firstUnreadId, isConnected } = useChat();
  const [isRepairOpen, setIsRepairOpen] = useState(false);
  const {
    scrollerRef,
    contentRef,
    unreadRef,
    handleScroll,
    scrollToBottom,
    isAway,
    missedCount,
  } = useThreadScroll(messages[id]);

  return (
    <>
      <main className='flex min-w-0 flex-1 flex-col bg-muted'>
        <ThreadHeader
          conversation={conversation}
          isRepairOpen={isRepairOpen}
          onRepairToggle={() => setIsRepairOpen((prev) => !prev)}
        />
        {isRepairOpen && (
          <div className='max-h-[45dvh] shrink-0 overflow-y-auto border-b border-solid bg-background xl:hidden'>
            <RepairDetails repair={repair} />
          </div>
        )}
        {!isConnected && (
          <p
            role='status'
            className='bg-destructive-light px-4 py-2.5 text-center text-sm text-destructive'
          >
            No connection. Messages will be sent when it’s back.
          </p>
        )}
        <div className='relative min-h-0 flex-1'>
          <div
            ref={scrollerRef}
            role='log'
            aria-label={`Messages with ${name}`}
            tabIndex={0}
            className='relative h-full overflow-y-auto overscroll-contain -outline-offset-2'
            onScroll={handleScroll}
          >
            <div
              ref={contentRef}
              className='mx-auto flex min-h-full max-w-4xl flex-col justify-end gap-3 px-3 py-4 md:px-5'
            >
              {buildThread(messages[id], firstUnreadId).map((item) => (
                <ThreadRow key={item.id} item={item} unreadRef={unreadRef} />
              ))}
              {isTyping && (
                <p className='self-start rounded-2xl rounded-bl-md border border-solid bg-background px-3.5 py-2 text-foreground-secondary'>
                  Typing…
                </p>
              )}
            </div>
          </div>
          {isAway && (
            <button
              type='button'
              aria-label={
                missedCount > 0
                  ? `${missedCount} new, go to latest`
                  : 'Go to latest message'
              }
              className='absolute bottom-4 right-4 flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-solid bg-background px-3 font-medium shadow-md'
              onClick={scrollToBottom}
            >
              {missedCount > 0 && `${missedCount} new`}
              <DownIcon />
            </button>
          )}
        </div>
        <Composer conversation={conversation} onSend={scrollToBottom} />
      </main>
      <aside
        aria-label='Repair details'
        className='hidden w-72 shrink-0 overflow-y-auto border-l border-solid bg-background xl:block'
      >
        <h2 className='px-5 pt-5 text-lg font-semibold'>Repair details</h2>
        <RepairDetails repair={repair} />
      </aside>
    </>
  );
};
