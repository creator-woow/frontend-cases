import { Author, Message, MessageStatus } from 'entities/conversation';
import { wait } from 'shared/lib';

import { ChatEvent, ChatEventType, ChatTransport } from './types';

interface ChatScript {
  replies: Record<string, string[]>;
  ambient: { conversationId: string; text: string; delay: number }[];
}

const SEND_DELAY = 500;
const READ_DELAY = 700;
const TYPING_DELAY = 1300;
const REPLY_DELAY = 3400;

export const createFakeTransport = ({
  replies,
  ambient,
}: ChatScript): ChatTransport => {
  const listeners = new Set<(event: ChatEvent) => void>();
  const replyTimers = new Map<string, number[]>();
  const usedReplies = new Map<string, number>();
  let missedEvents: ChatEvent[] = [];
  let isConnected = true;

  const broadcast = (event: ChatEvent) =>
    listeners.forEach((listener) => listener(event));

  const emit = (event: ChatEvent) => {
    if (isConnected) broadcast(event);
    else if (event.type !== ChatEventType.Typing) missedEvents.push(event);
  };

  const emitMessage = (conversationId: string, text: string) =>
    emit({
      type: ChatEventType.NewMessage,
      message: {
        id: crypto.randomUUID(),
        conversationId,
        author: Author.Them,
        text,
        sentAt: Date.now(),
        status: MessageStatus.Read,
      },
    });

  const scheduleReply = ({ conversationId }: Message) => {
    replyTimers.get(conversationId)?.forEach((id) => clearTimeout(id));

    const index = usedReplies.get(conversationId) ?? 0;
    const text = replies[conversationId]?.[index];

    const timers = [
      window.setTimeout(
        () => emit({ type: ChatEventType.Read, conversationId }),
        READ_DELAY,
      ),
    ];

    if (text) {
      timers.push(
        window.setTimeout(
          () =>
            emit({
              type: ChatEventType.Typing,
              conversationId,
              isTyping: true,
            }),
          TYPING_DELAY,
        ),
        window.setTimeout(() => {
          usedReplies.set(conversationId, index + 1);
          emitMessage(conversationId, text);
        }, REPLY_DELAY),
      );
    }

    replyTimers.set(conversationId, timers);
  };

  return {
    send: async (message) => {
      await wait(SEND_DELAY);
      if (!isConnected) throw new Error('No connection');
      scheduleReply(message);
    },
    subscribe: (listener) => {
      listeners.add(listener);

      const timers = ambient.map(({ conversationId, text, delay }) =>
        setTimeout(() => emitMessage(conversationId, text), delay),
      );

      return () => {
        listeners.delete(listener);
        timers.forEach(clearTimeout);
      };
    },
    setConnected: (nextConnected) => {
      isConnected = nextConnected;

      if (!isConnected) return;

      const events = missedEvents;

      missedEvents = [];
      events.forEach(broadcast);
    },
  };
};
