'use client';

import { FC, useEffect, useRef, useState } from 'react';
import { TableVirtuoso, TableVirtuosoHandle } from 'react-virtuoso';

import { StockOrder } from 'entities/stock';
import { ID, Nullable } from 'shared/types';
import { clsx, useAnimationFrame } from 'shared/lib';

import { PriceFeed } from '../api/price-feed';
import { useStockOrder } from '../lib/use-stock-order';
import { Sparkline } from './sparkline';

const REDRAW_INTERVAL = 100;

const priceFormat = new Intl.NumberFormat('en', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const changeFormat = new Intl.NumberFormat('en', {
  style: 'percent',
  signDisplay: 'exceptZero',
  minimumFractionDigits: 2,
});

interface StockTableProps {
  feed: PriceFeed;
  order: StockOrder;
  selectedId: Nullable<ID>;
  isPaused: boolean;
}

export const StockTable: FC<StockTableProps> = ({
  feed,
  order,
  selectedId,
  isPaused,
}) => {
  const tableRef = useRef<TableVirtuosoHandle>(null);
  const sinceRedrawRef = useRef(0);
  const [, setRedrawsCount] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const isFrozen = isHovered || isPaused || selectedId !== null;
  const stocks = useStockOrder(feed, order, isFrozen);

  useAnimationFrame((delta) => {
    sinceRedrawRef.current += delta;

    if (sinceRedrawRef.current < REDRAW_INTERVAL) return;

    sinceRedrawRef.current = 0;
    setRedrawsCount((prev) => prev + 1);
  });

  useEffect(() => {
    if (selectedId === null) return;

    tableRef.current?.scrollToIndex({
      index: stocks.findIndex(({ id }) => id === selectedId),
      align: 'center',
    });
  }, [selectedId, stocks]);

  return (
    <div
      className='flex flex-col gap-2'
      onPointerEnter={({ pointerType }) =>
        setIsHovered(pointerType === 'mouse')
      }
      onPointerLeave={() => setIsHovered(false)}
    >
      <TableVirtuoso
        ref={tableRef}
        className='!h-[24rem] rounded-lg border border-solid lg:!h-[31.75rem]'
        data={stocks}
        computeItemKey={(_, { id }) => id}
        components={{
          Table: (props) => (
            <table
              {...props}
              className='w-full table-fixed border-separate border-spacing-0 text-left tabular-nums'
            />
          ),
        }}
        fixedHeaderContent={() => (
          <tr className='bg-background text-sm text-foreground-secondary [&>th]:border-b [&>th]:px-4 [&>th]:py-2 [&>th]:font-medium'>
            <th>Stock</th>
            <th className='text-right'>Price</th>
            <th className='text-right'>Today</th>
            <th className='hidden sm:table-cell'>Last 20 seconds</th>
          </tr>
        )}
        itemContent={(_, { id, code }) => {
          const change = feed.getChange(id);
          const cellStyle = clsx(
            'h-9 border-b px-4',
            id === selectedId && 'bg-accent-light',
          );
          const changeStyle = change >= 0 ? 'text-success' : 'text-destructive';

          return (
            <>
              <td className={clsx(cellStyle, 'font-semibold')}>{code}</td>
              <td className={clsx(cellStyle, 'text-right')}>
                {priceFormat.format(feed.getPrice(id))}
              </td>
              <td
                className={clsx(
                  cellStyle,
                  changeStyle,
                  'text-right font-semibold',
                )}
              >
                {changeFormat.format(change)}
              </td>
              <td
                className={clsx(cellStyle, changeStyle, 'hidden sm:table-cell')}
              >
                <Sparkline values={feed.getHistory(id)} />
              </td>
            </>
          );
        }}
      />
      <p className='text-sm text-foreground-secondary'>
        {isFrozen
          ? 'Order is held still so rows don’t jump away. Prices keep moving.'
          : 'Rows reorder as prices move. Point at the table to hold the order.'}
      </p>
    </div>
  );
};
