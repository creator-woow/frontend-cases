'use client';

import { useSyncExternalStore } from 'react';

import {
  Author,
  Conversation,
  Message,
  MessageStatus,
} from 'entities/conversation';
import { Nullable } from 'shared/types';
import { createStore } from 'shared/lib';

import { createFakeTransport } from '../api/fake-transport';
import { CHAT_SCRIPT, createChatSeed } from '../api/seed';
import { ChatEvent, ChatEventType } from '../api/types';

interface ChatState {
  conversations: Record<string, Conversation>;
  messages: Record<string, Message[]>;
  activeId: Nullable<string>;
  firstUnreadId: Nullable<string>;
  isConnected: boolean;
}

const transport = createFakeTransport(CHAT_SCRIPT);

const store = createStore<ChatState>({
  ...createChatSeed(Date.now()),
  activeId: null,
  firstUnreadId: null,
  isConnected: true,
});

const patchConversation = (id: string, patch: Partial<Conversation>) =>
  store.set(({ conversations }) => ({
    conversations: {
      ...conversations,
      [id]: { ...conversations[id], ...patch },
    },
  }));

const changeMessages = (
  id: string,
  getMessages: (messages: Message[]) => Message[],
) =>
  store.set(({ messages }) => ({
    messages: { ...messages, [id]: getMessages(messages[id] ?? []) },
  }));

const putMessage = (message: Message) =>
  changeMessages(message.conversationId, (messages) =>
    [...messages.filter(({ id }) => id !== message.id), message].sort(
      (a, b) => a.sentAt - b.sentAt,
    ),
  );

const changeStatus = ({ id, conversationId }: Message, status: MessageStatus) =>
  changeMessages(conversationId, (messages) =>
    messages.map((message) =>
      message.id === id ? { ...message, status } : message,
    ),
  );

const deliverMessage = async (message: Message) => {
  putMessage(message);
  try {
    await transport.send(message);
    changeStatus(message, MessageStatus.Sent);
  } catch {
    changeStatus(message, MessageStatus.Failed);
  }
};

const receiveMessage = (message: Message) => {
  const { activeId, conversations, messages } = store.get();
  const { id, conversationId } = message;

  if (messages[conversationId]?.some((item) => item.id === id)) return;

  putMessage(message);
  patchConversation(conversationId, {
    isTyping: false,
    unreadCount:
      conversationId === activeId
        ? 0
        : conversations[conversationId].unreadCount + 1,
  });
};

const handleEvent = (event: ChatEvent) => {
  switch (event.type) {
    case ChatEventType.NewMessage:
      receiveMessage(event.message);
      break;
    case ChatEventType.Typing:
      patchConversation(event.conversationId, { isTyping: event.isTyping });
      break;
    case ChatEventType.Read:
      changeMessages(event.conversationId, (messages) =>
        messages.map((message) =>
          message.status === MessageStatus.Sent
            ? { ...message, status: MessageStatus.Read }
            : message,
        ),
      );
  }
};

const findFirstUnreadId = (messages: Message[], unreadCount: number) =>
  unreadCount > 0
    ? (messages.filter(({ author }) => author === Author.Them).at(-unreadCount)
        ?.id ?? null)
    : null;

export const listenChat = () => transport.subscribe(handleEvent);

export const openConversation = (id: Nullable<string>) => {
  const { activeId, conversations, messages } = store.get();

  if (id === activeId) return;

  store.set(() => ({
    activeId: id,
    firstUnreadId:
      id && findFirstUnreadId(messages[id], conversations[id].unreadCount),
  }));

  if (id) patchConversation(id, { unreadCount: 0 });
};

export const changeDraft = (id: string, draft: string) =>
  patchConversation(id, { draft });

export const sendDraft = async (id: string) => {
  const text = store.get().conversations[id].draft.trim();

  if (!text) return;

  patchConversation(id, { draft: '' });
  store.set(() => ({ firstUnreadId: null }));

  await deliverMessage({
    id: crypto.randomUUID(),
    conversationId: id,
    author: Author.Me,
    text,
    sentAt: Date.now(),
    status: MessageStatus.Sending,
  });
};

export const retryMessage = (message: Message) =>
  deliverMessage({
    ...message,
    sentAt: Date.now(),
    status: MessageStatus.Sending,
  });

export const changeConnection = async (isConnected: boolean) => {
  transport.setConnected(isConnected);
  store.set(() => ({ isConnected }));

  if (!isConnected) return;

  const failedMessages = Object.values(store.get().messages)
    .flat()
    .filter(({ status }) => status === MessageStatus.Failed)
    .sort((a, b) => a.sentAt - b.sentAt);

  await Promise.all(failedMessages.map(retryMessage));
};

export const useChat = () =>
  useSyncExternalStore(store.subscribe, store.get, store.get);
