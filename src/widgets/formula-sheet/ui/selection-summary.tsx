import { FC } from 'react';

import { CellRange, getRangeAddresses, Sheet } from 'entities/sheet';
import { formatDecimal, formatInteger } from 'shared/lib';

interface SelectionSummaryProps {
  sheet: Sheet;
  selection: CellRange;
}

export const SelectionSummary: FC<SelectionSummaryProps> = ({
  sheet,
  selection,
}) => {
  const numbers = getRangeAddresses(selection)
    .map(sheet.getValue)
    .filter((value) => typeof value === 'number');
  const sum = numbers.reduce((total, number) => total + number, 0);

  if (numbers.length < 2)
    return (
      <p className='text-sm text-foreground-secondary'>
        Double-click a cell to edit. Select several numbers to see their sum.
        Copy and paste work with Excel and Google Sheets.
      </p>
    );

  return (
    <p className='flex flex-wrap gap-x-5 text-sm tabular-nums'>
      <span>Sum {formatDecimal(sum)}</span>
      <span>Average {formatDecimal(sum / numbers.length)}</span>
      <span>Numbers {formatInteger(numbers.length)}</span>
    </p>
  );
};
