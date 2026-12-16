'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import { Author, Message } from 'entities/conversation';
import { Nullable } from 'shared/types';

const BOTTOM_THRESHOLD = 48;

const getSizeKey = ({ scrollHeight, clientHeight }: HTMLElement) =>
  `${scrollHeight}:${clientHeight}`;

export const useThreadScroll = (messages: Message[]) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const unreadRef = useRef<HTMLDivElement>(null);
  const isPinnedRef = useRef(true);
  const measuredSizeRef = useRef('');
  const [seenCount, setSeenCount] = useState<Nullable<number>>(null);

  const scrollToBottom = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    isPinnedRef.current = true;
    setSeenCount(null);
    scroller.scrollTop = scroller.scrollHeight;
  }, []);

  const handleScroll = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const isAwaitingLayout = getSizeKey(scroller) !== measuredSizeRef.current;
    if (isPinnedRef.current && isAwaitingLayout) return;
    const distance =
      scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
    const isPinned = distance < BOTTOM_THRESHOLD;
    isPinnedRef.current = isPinned;
    setSeenCount((count) => (isPinned ? null : (count ?? messages.length)));
  };

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return;

    scroller.scrollTop = scroller.scrollHeight;
    const unreadTop = unreadRef.current?.offsetTop;
    if (unreadTop !== undefined && unreadTop < scroller.scrollTop) {
      scroller.scrollTop = unreadTop;
      isPinnedRef.current = false;
    }

    const observer = new ResizeObserver(() => {
      measuredSizeRef.current = getSizeKey(scroller);
      if (isPinnedRef.current) scroller.scrollTop = scroller.scrollHeight;
    });
    observer.observe(scroller);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const missedCount =
    seenCount === null
      ? 0
      : messages.slice(seenCount).filter(({ author }) => author === Author.Them)
          .length;

  return {
    scrollerRef,
    contentRef,
    unreadRef,
    handleScroll,
    scrollToBottom,
    isAway: seenCount !== null,
    missedCount,
  };
};
