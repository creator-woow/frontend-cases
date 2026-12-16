import {
  CellAddress,
  CellChange,
  CellRange,
  formatValue,
  getRangeAddresses,
  getRangeSize,
  isInsideSheet,
  Sheet,
  shiftFormula,
} from 'entities/sheet';

const SHEET_MIME_TYPE = 'application/x-formula-sheet';

interface CopiedCells {
  from: CellAddress;
  inputs: string[][];
}

const groupByRow = <T>(items: T[], columns: number) =>
  Array.from({ length: items.length / columns }, (_, row) =>
    items.slice(row * columns, (row + 1) * columns),
  );

export const writeClipboard = (
  data: DataTransfer,
  sheet: Sheet,
  range: CellRange,
) => {
  const { columns } = getRangeSize(range);
  const addresses = getRangeAddresses(range);
  const values = addresses.map((address) =>
    formatValue(sheet.getValue(address)),
  );
  const copied: CopiedCells = {
    from: range.from,
    inputs: groupByRow(addresses.map(sheet.getInput), columns),
  };

  data.setData(
    'text/plain',
    groupByRow(values, columns)
      .map((row) => row.join('\t'))
      .join('\n'),
  );
  data.setData(SHEET_MIME_TYPE, JSON.stringify(copied));
};

const readText = (text: string) =>
  text
    .replace(/\r?\n$/, '')
    .split(/\r?\n/)
    .map((row) => row.split('\t'));

export const readClipboard = (
  data: DataTransfer,
  selection: CellRange,
): CellChange[] => {
  const copiedText = data.getData(SHEET_MIME_TYPE);
  const copied: CopiedCells = copiedText
    ? JSON.parse(copiedText)
    : { from: selection.from, inputs: readText(data.getData('text/plain')) };
  const { from, inputs } = copied;
  const size = getRangeSize(selection);
  const isSingleCell = inputs.length === 1 && inputs[0].length === 1;

  const target = isSingleCell
    ? size
    : {
        rows: inputs.length,
        columns: Math.max(...inputs.map(({ length }) => length)),
      };

  return Array.from({ length: target.rows * target.columns }, (_, index) => {
    const row = Math.floor(index / target.columns);
    const column = index % target.columns;
    const address = {
      row: selection.from.row + row,
      column: selection.from.column + column,
    };
    const source = isSingleCell ? { row: 0, column: 0 } : { row, column };

    return {
      address,
      input: shiftFormula(inputs[source.row][source.column] ?? '', {
        row: address.row - from.row - source.row,
        column: address.column - from.column - source.column,
      }),
    };
  }).filter(({ address }) => isInsideSheet(address));
};
