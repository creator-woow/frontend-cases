'use client';

import { FC, KeyboardEvent, MouseEvent } from 'react';

import {
  CellAddress,
  CellValue,
  formatAddress,
  FormulaError,
  formatValue,
} from 'entities/sheet';
import { Nullable } from 'shared/types';
import { clsx } from 'shared/lib';

const PRECEDENT_STYLES = [
  'bg-warning-light',
  'bg-success-light',
  'bg-[hsl(280_60%_94%)]',
];

const LEFT_BUTTON = 1;

interface SheetCellProps {
  address: CellAddress;
  value: CellValue;
  draft: Nullable<string>;
  precedentIndex: number;
  isActive: boolean;
  isSelected: boolean;
  isHeading: boolean;
  isInputFocused: boolean;
  onPress: (address: CellAddress, isExtending: boolean) => boolean;
  onExtend: (address: CellAddress) => void;
  onEdit: () => void;
  onDraftChange: (draft: string) => void;
  onDraftCommit: () => void;
  onInputKeyDown: (e: KeyboardEvent) => void;
}

export const SheetCell: FC<SheetCellProps> = ({
  address,
  value,
  draft,
  precedentIndex,
  isActive,
  isSelected,
  isHeading,
  isInputFocused,
  onPress,
  onExtend,
  onEdit,
  onDraftChange,
  onDraftCommit,
  onInputKeyDown,
}) => {
  const isEditing = isActive && draft !== null;

  const handleMouseDown = (e: MouseEvent) => {
    if (e.button !== 0 || isEditing) return;

    if (!onPress(address, e.shiftKey)) e.preventDefault();
  };

  const handleMouseEnter = ({ buttons }: MouseEvent) => {
    if (buttons === LEFT_BUTTON && draft === null) onExtend(address);
  };

  return (
    <td
      role='gridcell'
      aria-selected={isSelected}
      data-address={formatAddress(address)}
      className={clsx(
        'relative h-8 cursor-cell scroll-ml-12 select-none truncate border-b border-r bg-background px-2',
        typeof value === 'number' && 'text-right',
        value instanceof FormulaError && 'font-semibold text-destructive',
        isHeading && 'font-semibold',
        isSelected && 'bg-accent-light',
        precedentIndex >= 0 &&
          PRECEDENT_STYLES[precedentIndex % PRECEDENT_STYLES.length],
        isActive &&
          'outline outline-2 -outline-offset-2 outline-accent bg-background',
        isEditing && 'z-10 overflow-visible',
      )}
      onMouseDown={handleMouseDown}
      onMouseEnter={handleMouseEnter}
      onDoubleClick={onEdit}
    >
      {isEditing && isInputFocused ? (
        <input
          autoFocus
          aria-label={`Cell ${formatAddress(address)}`}
          className='absolute left-0 top-0 h-full w-full min-w-[16rem] border-2 border-solid border-accent bg-background px-1.5 outline-none'
          spellCheck={false}
          autoComplete='off'
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          onBlur={onDraftCommit}
          onKeyDown={onInputKeyDown}
        />
      ) : (
        (isEditing && draft) || formatValue(value)
      )}
    </td>
  );
};
