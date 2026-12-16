'use client';

import { FC } from 'react';

import {
  ERROR_MESSAGES,
  formatAddress,
  FormulaError,
  Sheet,
} from 'entities/sheet';
import { Input } from 'shared/ui';

import { SheetEditor } from '../lib/use-sheet-editor';

interface FormulaBarProps {
  sheet: Sheet;
  editor: SheetEditor;
}

export const FormulaBar: FC<FormulaBarProps> = ({ sheet, editor }) => {
  const { anchor, draft, input } = editor;
  const value = sheet.getValue(anchor);
  const hasError = draft === null && value instanceof FormulaError;

  return (
    <div className='flex flex-col gap-1'>
      <label className='flex items-center gap-3'>
        <span className='w-14 shrink-0 text-center font-semibold tabular-nums'>
          {formatAddress(anchor)}
        </span>
        <Input
          className='min-w-0 flex-1'
          aria-label={`Value or formula of ${formatAddress(anchor)}`}
          placeholder='Type a value, or start a formula with ='
          spellCheck={false}
          autoComplete='off'
          status={hasError ? 'error' : undefined}
          value={input}
          onChange={(e) => editor.handleDraftChange(e.target.value)}
          onBlur={editor.handleDraftCommit}
          onKeyDown={editor.handleInputKeyDown}
        />
      </label>
      <p
        role='status'
        className='min-h-5 pl-[4.25rem] text-sm text-destructive'
      >
        {hasError && ERROR_MESSAGES[value.code]}
      </p>
    </div>
  );
};
