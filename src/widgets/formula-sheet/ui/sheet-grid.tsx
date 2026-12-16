'use client';

import { FC, Ref, useImperativeHandle, useRef } from 'react';
import { TableVirtuoso, TableVirtuosoHandle } from 'react-virtuoso';

import {
  CellAddress,
  COLUMNS_COUNT,
  formatAddress,
  getColumnName,
  isInRange,
  ROWS_COUNT,
  Sheet,
} from 'entities/sheet';
import { Nullable } from 'shared/types';
import { clsx } from 'shared/lib';

import { SheetEditor } from '../lib/use-sheet-editor';
import { SheetCell } from './sheet-cell';

const COLUMNS = Array.from({ length: COLUMNS_COUNT }, (_, index) => index);
const COLUMN_WIDTHS = [88, 152, 80, 84, 100, 92, 100, 136, 132, 124, 108];
const ROW_NUMBER_WIDTH = 56;
const ROW_HEIGHT = 32;
const FROZEN_ROWS_COUNT = 1;

const TABLE_WIDTH = COLUMN_WIDTHS.reduce(
  (total, width) => total + width,
  ROW_NUMBER_WIDTH,
);

const HEADER_STYLE =
  'border-b border-r bg-muted text-center text-sm font-normal text-foreground-secondary';

export interface SheetGridHandle {
  focus: () => void;
  showCell: (address: CellAddress) => void;
}

interface SheetGridProps {
  ref: Ref<SheetGridHandle>;
  sheet: Sheet;
  editor: SheetEditor;
}

export const SheetGrid: FC<SheetGridProps> = ({ ref, sheet, editor }) => {
  const tableRef = useRef<TableVirtuosoHandle>(null);
  const scrollerRef = useRef<Nullable<HTMLElement>>(null);
  const { anchor, selection, precedents } = editor;

  useImperativeHandle(ref, () => ({
    focus: () => scrollerRef.current?.focus({ preventScroll: true }),
    showCell: (address) => {
      const showColumn = () =>
        scrollerRef.current
          ?.querySelector(`[data-address=${formatAddress(address)}]`)
          ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });

      tableRef.current?.scrollIntoView({
        index: Math.max(0, address.row - FROZEN_ROWS_COUNT),
        done: showColumn,
      });
    },
  }));

  const renderRow = (row: number) => (
    <>
      <th
        scope='row'
        className={clsx(
          HEADER_STYLE,
          'sticky left-0 z-20 h-8',
          row >= selection.from.row &&
            row <= selection.to.row &&
            'font-semibold text-foreground',
        )}
      >
        {row + 1}
      </th>
      {COLUMNS.map((column) => {
        const address = { column, row };
        const isActive = anchor.column === column && anchor.row === row;

        return (
          <SheetCell
            key={column}
            address={address}
            value={sheet.getValue(address)}
            draft={editor.draft}
            precedentIndex={precedents.findIndex((range) =>
              isInRange(range, address),
            )}
            isActive={isActive}
            isSelected={isInRange(selection, address)}
            isHeading={row < FROZEN_ROWS_COUNT}
            isInputFocused={editor.isCellFocused}
            onPress={editor.handleCellPress}
            onExtend={editor.handleCellExtend}
            onEdit={editor.handleCellEdit}
            onDraftChange={editor.handleDraftChange}
            onDraftCommit={editor.handleDraftCommit}
            onInputKeyDown={editor.handleInputKeyDown}
          />
        );
      })}
    </>
  );

  return (
    <div {...editor.gridEvents}>
      <TableVirtuoso
        ref={tableRef}
        scrollerRef={(element) => {
          scrollerRef.current = element as Nullable<HTMLElement>;
        }}
        aria-label='Orders'
        className='!h-[25.25rem] rounded-lg border border-solid -outline-offset-2 lg:!h-[33.25rem]'
        totalCount={ROWS_COUNT - FROZEN_ROWS_COUNT}
        fixedItemHeight={ROW_HEIGHT}
        components={{
          Table: (props) => (
            <table
              {...props}
              role='grid'
              className='table-fixed border-separate border-spacing-0 text-left text-sm tabular-nums'
              style={{ ...props.style, width: TABLE_WIDTH }}
            />
          ),
        }}
        fixedHeaderContent={() => (
          <>
            <tr>
              <th
                aria-label='Row'
                className={clsx(HEADER_STYLE, 'sticky left-0 z-20')}
                style={{ width: ROW_NUMBER_WIDTH }}
              />
              {COLUMNS.map((column) => (
                <th
                  key={column}
                  scope='col'
                  className={clsx(
                    HEADER_STYLE,
                    'h-8 cursor-pointer hover:bg-border',
                    column >= selection.from.column &&
                      column <= selection.to.column &&
                      'font-semibold text-foreground',
                  )}
                  style={{ width: COLUMN_WIDTHS[column] }}
                  onClick={() => editor.handleColumnSelect(column)}
                >
                  {getColumnName(column)}
                </th>
              ))}
            </tr>
            <tr>{renderRow(0)}</tr>
          </>
        )}
        itemContent={(index) => renderRow(index + FROZEN_ROWS_COUNT)}
      />
    </div>
  );
};
