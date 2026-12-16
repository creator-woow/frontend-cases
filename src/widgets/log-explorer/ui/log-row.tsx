import { memo } from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { LOG_LEVEL_LABELS, LogLevel, LogLine, LogQuery } from 'entities/log';
import { clsx } from 'shared/lib';

import { MarkedText } from './marked-text';

dayjs.extend(utc);

const LEVEL_STYLES: Record<LogLevel, string> = {
  [LogLevel.Info]: 'text-foreground-secondary',
  [LogLevel.Warning]: 'text-warning',
  [LogLevel.Error]: 'text-destructive',
};

interface LogRowProps {
  log?: LogLine;
  top: number;
  height: number;
  query: LogQuery;
  isSelected: boolean;
  onSelect: (log: LogLine) => void;
}

export const LogRow = memo<LogRowProps>(
  ({ log, top, height, query, isSelected, onSelect }) => (
    <button
      type='button'
      tabIndex={-1}
      className={clsx(
        'absolute inset-x-0 top-0 grid cursor-pointer grid-cols-[6.5rem_1fr] items-center gap-x-3 border-b border-solid bg-transparent px-4 text-left text-sm tabular-nums hover:bg-muted md:grid-cols-[6.5rem_4.5rem_minmax(0,1fr)]',
        isSelected && 'bg-accent-light hover:bg-accent-light',
      )}
      style={{ height, transform: `translateY(${top}px)` }}
      disabled={!log}
      onClick={() => log && onSelect(log)}
    >
      {log && (
        <>
          <span className='text-foreground-secondary'>
            {dayjs.utc(log.time).format('HH:mm:ss.SSS')}
          </span>
          <span className={clsx('font-semibold', LEVEL_STYLES[log.level])}>
            {LOG_LEVEL_LABELS[log.level]}
          </span>
          <span className='col-span-2 truncate md:col-span-1'>
            <MarkedText text={log.text} query={query} />
          </span>
        </>
      )}
    </button>
  ),
);
