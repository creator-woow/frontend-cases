'use client';

import { FC, memo, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { IndexedMeter, searchMeters } from 'entities/meter';
import { Button, ButtonColor, ButtonVariant } from 'shared/ui';

import { getRowRange } from '../lib/row-range';
import { FastTableRow } from './fast-table-row';

const ROW_HEIGHT = 40;
const VIEWPORT_HEIGHT = 400;
const OVERSCAN = 6;
const COLUMNS_COUNT = 6;

interface SpacerProps {
  rows: number;
}

const Spacer: FC<SpacerProps> = ({ rows }) =>
  rows > 0 && (
    <tr aria-hidden>
      <td
        className='table-spacer'
        colSpan={COLUMNS_COUNT}
        style={{ height: rows * ROW_HEIGHT }}
      />
    </tr>
  );

interface FastTableProps {
  meters: IndexedMeter[];
  query: string;
  onClear: () => void;
}

export const FastTable = memo<FastTableProps>(({ meters, query, onClear }) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  const found = useMemo(() => searchMeters(meters, query), [meters, query]);

  const { start, end } = getRowRange({
    scrollTop,
    viewportHeight: VIEWPORT_HEIGHT,
    rowHeight: ROW_HEIGHT,
    rowsCount: found.length,
    overscan: OVERSCAN,
  });

  useLayoutEffect(() => {
    viewportRef.current?.scrollTo({ top: 0 });
    setScrollTop(0);
  }, [query]);

  return (
    <div
      ref={viewportRef}
      className='table-viewport'
      tabIndex={0}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      {found.length === 0 ? (
        <div className='flex h-full flex-col items-center justify-center gap-4 p-4 text-center text-base'>
          <p>No meters match “{query}”.</p>
          <Button
            variant={ButtonVariant.Outlined}
            color={ButtonColor.Default}
            onClick={onClear}
          >
            Clear search
          </Button>
        </div>
      ) : (
        <table className='fast-table' aria-rowcount={found.length + 1}>
          <thead>
            <tr>
              <th>Equipment</th>
              <th className='table-site'>Site</th>
              <th className='text-right'>Load, kW</th>
              <th>Status</th>
              <th className='table-updated'>Updated</th>
              <th className='table-meter'>Meter</th>
            </tr>
          </thead>
          <tbody>
            <Spacer rows={start} />
            {found.slice(start, end).map((meter, index) => (
              <FastTableRow
                key={meter.id}
                meter={meter}
                position={start + index + 2}
              />
            ))}
            <Spacer rows={found.length - end} />
          </tbody>
        </table>
      )}
    </div>
  );
});
