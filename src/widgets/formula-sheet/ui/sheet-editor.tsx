'use client';

import { FC } from 'react';

import { CellAddress, Sheet } from 'entities/sheet';
import { formatDecimal, formatInteger } from 'shared/lib';
import { Button, ButtonColor, ButtonVariant, Stats } from 'shared/ui';

import { useSheetEditor } from '../lib/use-sheet-editor';
import { FormulaBar } from './formula-bar';
import { SelectionSummary } from './selection-summary';
import { SheetGrid } from './sheet-grid';

const TAX_RATE: CellAddress = { column: 9, row: 0 };
const FIRST_PRICE: CellAddress = { column: 2, row: 1 };
const LOOP_FORMULA = '=H3';

interface SheetEditorProps {
  sheet: Sheet;
}

export const SheetEditor: FC<SheetEditorProps> = ({ sheet }) => {
  const editor = useSheetEditor(sheet);
  const { lastUpdate, canUndo, canRedo, handleChange, handleUndo, handleRedo } =
    editor.changes;

  const increase = (address: CellAddress, step: number) =>
    handleChange([
      { address, input: String(Number(sheet.getValue(address)) + step) },
    ]);

  const actions = [
    { label: 'Raise the tax rate', onClick: () => increase(TAX_RATE, 1) },
    {
      label: 'Raise the first price',
      onClick: () => increase(FIRST_PRICE, 10),
    },
    {
      label: 'Make a formula loop',
      onClick: () =>
        handleChange([{ address: FIRST_PRICE, input: LOOP_FORMULA }]),
    },
  ];

  return (
    <div className='flex flex-col gap-5'>
      <div className='flex flex-wrap items-end justify-between gap-x-8 gap-y-5'>
        <Stats
          items={[
            {
              label: 'Formulas recalculated',
              value: formatInteger(lastUpdate.calculatedCount),
            },
            {
              label: 'It took',
              value: `${formatDecimal(lastUpdate.duration)} ms`,
            },
          ]}
        />
        <div className='flex flex-wrap gap-2'>
          {actions.map(({ label, onClick }) => (
            <Button
              key={label}
              variant={ButtonVariant.Outlined}
              color={ButtonColor.Default}
              onClick={onClick}
            >
              {label}
            </Button>
          ))}
          <Button
            variant={ButtonVariant.Text}
            color={ButtonColor.Default}
            disabled={!canUndo}
            onClick={handleUndo}
          >
            Undo
          </Button>
          <Button
            variant={ButtonVariant.Text}
            color={ButtonColor.Default}
            disabled={!canRedo}
            onClick={handleRedo}
          >
            Redo
          </Button>
        </div>
      </div>
      <div className='flex flex-col gap-2'>
        <FormulaBar sheet={sheet} editor={editor} />
        <SheetGrid ref={editor.gridRef} sheet={sheet} editor={editor} />
        <SelectionSummary sheet={sheet} selection={editor.selection} />
      </div>
    </div>
  );
};
