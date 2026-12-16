'use client';

import { FC, useEffect, useLayoutEffect } from 'react';
import { parseAsString, useQueryState } from 'nuqs';

import { buildInbox } from 'entities/conversation';
import { useIsMobile } from 'shared/lib';

import { listenChat, openConversation, useChat } from '../lib/chat-store';
import { Inbox } from './inbox';
import { Thread } from './thread';

export const Chat: FC = () => {
  const isMobile = useIsMobile();
  const [requestedId, setRequestedId] = useQueryState('c', parseAsString);
  const { conversations, messages, activeId } = useChat();

  const conversation = requestedId ? conversations[requestedId] : undefined;
  const conversationId = conversation?.id ?? null;
  const isOpen = !!conversation && activeId === conversationId;

  useEffect(() => listenChat(), []);

  useLayoutEffect(() => {
    openConversation(conversationId);
  }, [conversationId]);

  useEffect(() => {
    if (conversationId || isMobile) return;

    const [latest] = buildInbox({ conversations, messages });

    setRequestedId(latest.conversation.id);
  }, [conversationId, isMobile, conversations, messages, setRequestedId]);

  return (
    <div className='flex h-dvh overflow-hidden'>
      <Inbox activeId={conversationId} />
      {isOpen && <Thread key={conversation.id} conversation={conversation} />}
    </div>
  );
};
