'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const MAX_SCROLL_HEIGHT = 15_000_000;
const OVERSCAN = 4;

interface UseLongListParams {
  count: number;
  rowHeight: number;
  viewHeight: number;
}

export const useLongList = ({
  count,
  rowHeight,
  viewHeight,
}: UseLongListParams) => {
  const viewRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  const fullHeight = count * rowHeight;
  const scrollHeight = Math.min(fullHeight, MAX_SCROLL_HEIGHT);
  const scale =
    scrollHeight > viewHeight
      ? (fullHeight - viewHeight) / (scrollHeight - viewHeight)
      : 1;
  const listTop = scrollTop * scale;
  const from = Math.max(0, Math.floor(listTop / rowHeight) - OVERSCAN);
  const to = Math.min(
    count,
    Math.ceil((listTop + viewHeight) / rowHeight) + OVERSCAN,
  );

  const scaleRef = useRef(scale);

  useEffect(() => {
    scaleRef.current = scale;
  }, [scale]);

  const scrollToPosition = useCallback(
    (position: number) =>
      viewRef.current?.scrollTo({
        top:
          (position * rowHeight - (viewHeight - rowHeight) / 2) /
          scaleRef.current,
      }),
    [rowHeight, viewHeight],
  );

  return {
    viewRef,
    scrollHeight,
    rows: Array.from({ length: Math.max(0, to - from) }, (_, index) => ({
      position: from + index,
      top: scrollTop + (from + index) * rowHeight - listTop,
    })),
    from,
    to,
    handleScroll: () => setScrollTop(viewRef.current?.scrollTop ?? 0),
    scrollToPosition,
  };
};
