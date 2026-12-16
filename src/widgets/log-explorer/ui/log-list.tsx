'use client';

import { FC, useEffect } from 'react';

import { LogLine, LogQuery } from 'entities/log';
import { Nullable } from 'shared/types';
import { useIsMobile } from 'shared/lib';

import { SearchProgress } from '../api/types';
import { useLongList } from '../lib/use-long-list';
import { LogRow } from './log-row';

const VIEW_HEIGHT = 480;
const ROW_HEIGHT = 30;
const MOBILE_ROW_HEIGHT = 52;

interface LogListProps {
  progress: SearchProgress;
  query: LogQuery;
  selectedLog: Nullable<LogLine>;
  targetPosition: { position: number };
  getLine: (position: number) => LogLine | undefined;
  onRangeChange: (from: number, to: number) => void;
  onSelect: (log: LogLine) => void;
}

export const LogList: FC<LogListProps> = ({
  progress,
  query,
  selectedLog,
  targetPosition,
  getLine,
  onRangeChange,
  onSelect,
}) => {
  const isMobile = useIsMobile();
  const rowHeight = isMobile ? MOBILE_ROW_HEIGHT : ROW_HEIGHT;
  const {
    viewRef,
    scrollHeight,
    rows,
    from,
    to,
    handleScroll,
    scrollToPosition,
  } = useLongList({
    count: progress.foundCount,
    rowHeight,
    viewHeight: VIEW_HEIGHT,
  });

  useEffect(() => {
    onRangeChange(from, to);
  }, [progress, from, to, onRangeChange]);

  useEffect(() => {
    scrollToPosition(targetPosition.position);
  }, [targetPosition, scrollToPosition]);

  return (
    <div
      ref={viewRef}
      role='log'
      aria-label='Found log lines'
      tabIndex={0}
      className='relative overflow-y-auto overscroll-contain rounded-lg border border-solid -outline-offset-2'
      style={{ height: VIEW_HEIGHT }}
      onScroll={handleScroll}
    >
      {progress.foundCount > 0 ? (
        <div
          className='relative overflow-hidden'
          style={{ height: scrollHeight }}
        >
          {rows.map(({ position, top }) => {
            const log = getLine(position);

            return (
              <LogRow
                key={position}
                log={log}
                top={top}
                height={rowHeight}
                query={query}
                isSelected={!!log && log.line === selectedLog?.line}
                onSelect={onSelect}
              />
            );
          })}
        </div>
      ) : (
        <p className='px-4 py-20 text-center text-foreground-secondary'>
          No lines match this search.
        </p>
      )}
    </div>
  );
};
