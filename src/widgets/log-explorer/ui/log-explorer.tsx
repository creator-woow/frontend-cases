'use client';

import { FC, useState } from 'react';

import { LOG_LEVELS, LogLine, LogQuery, LOGS_COUNT } from 'entities/log';
import { Nullable } from 'shared/types';
import { formatInteger, pluralize } from 'shared/lib';
import { Button, ButtonColor, ButtonVariant } from 'shared/ui';

import { useLogSearch } from '../lib/use-log-search';
import { LogChart } from './log-chart';
import { LogFilters } from './log-filters';
import { LogList } from './log-list';

const EMPTY_QUERY: LogQuery = { text: '', isRegex: false, levels: LOG_LEVELS };

export const LogExplorer: FC = () => {
  const [query, setQuery] = useState(EMPTY_QUERY);
  const [selectedLog, setSelectedLog] = useState<Nullable<LogLine>>(null);
  const {
    progress,
    shownQuery,
    errorMessage,
    targetPosition,
    search,
    findTime,
    loadLines,
    getLine,
  } = useLogSearch();

  const handleQueryChange = (nextQuery: LogQuery) => {
    setQuery(nextQuery);
    setSelectedLog(null);
    search(nextQuery);
  };

  const handleContextShow = ({ line }: LogLine) => {
    setQuery(EMPTY_QUERY);
    search(EMPTY_QUERY, line);
  };

  if (!progress)
    return (
      <p className='h-[46rem] text-foreground-secondary'>
        Writing a million log lines…
      </p>
    );

  const isFiltered = query.text !== '' || query.levels.length === 1;

  return (
    <div className='flex flex-col gap-5'>
      <LogFilters
        query={query}
        errorMessage={errorMessage}
        onChange={handleQueryChange}
      />
      <p aria-live='polite' className='tabular-nums'>
        <strong className='text-2xl font-bold'>
          {pluralize(progress.foundCount, 'line', 'lines')}
        </strong>{' '}
        <span className='text-foreground-secondary'>
          {progress.scannedCount < LOGS_COUNT
            ? `so far, ${formatInteger(progress.scannedCount)} checked`
            : `found in ${Math.round(progress.duration)} ms`}
        </span>
      </p>
      <LogChart progress={progress} onTimeSelect={findTime} />
      <LogList
        progress={progress}
        query={shownQuery}
        selectedLog={selectedLog}
        targetPosition={targetPosition}
        getLine={getLine}
        onRangeChange={loadLines}
        onSelect={setSelectedLog}
      />
      {selectedLog ? (
        <div className='flex flex-col items-start justify-between gap-3 rounded-lg bg-muted px-4 py-4 md:flex-row md:items-center'>
          <p className='min-w-0 [overflow-wrap:anywhere]'>{selectedLog.text}</p>
          {isFiltered && (
            <Button
              className='shrink-0'
              variant={ButtonVariant.Outlined}
              color={ButtonColor.Default}
              onClick={() => handleContextShow(selectedLog)}
            >
              Show what happened around it
            </Button>
          )}
        </div>
      ) : (
        <p className='text-sm text-foreground-secondary'>
          Click a bar to jump to that time, or a line to read it in full. Times
          are in UTC.
        </p>
      )}
    </div>
  );
};
