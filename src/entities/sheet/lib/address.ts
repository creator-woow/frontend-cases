import { COLUMNS_COUNT, ROWS_COUNT } from '../const';
import { CellAddress, CellRange, ErrorCode } from '../types';
import { FormulaError } from './formula-error';

const FIRST_LETTER_CODE = 65;
const LETTERS_COUNT = 26;
const ADDRESS_PATTERN = /^(\$?)([A-Z]+)(\$?)(\d+)$/;

export const getColumnName = (column: number) =>
  String.fromCharCode(FIRST_LETTER_CODE + column);

export const formatAddress = ({ column, row }: CellAddress) =>
  `${getColumnName(column)}${row + 1}`;

export const isInsideSheet = ({ column, row }: CellAddress) =>
  column >= 0 && column < COLUMNS_COUNT && row >= 0 && row < ROWS_COUNT;

export const getCellKey = ({ column, row }: CellAddress) =>
  row * COLUMNS_COUNT + column;

export const getKeyAddress = (key: number): CellAddress => ({
  column: key % COLUMNS_COUNT,
  row: Math.floor(key / COLUMNS_COUNT),
});

export const readAddress = (text: string) => {
  const [, columnLock, letters, rowLock, rowText] =
    ADDRESS_PATTERN.exec(text) ?? [];

  const column =
    [...letters].reduce(
      (total, letter) =>
        total * LETTERS_COUNT + letter.charCodeAt(0) - FIRST_LETTER_CODE + 1,
      0,
    ) - 1;

  return { columnLock, rowLock, address: { column, row: Number(rowText) - 1 } };
};

export const parseAddress = (text: string) => {
  const { address } = readAddress(text);

  if (!isInsideSheet(address)) throw new FormulaError(ErrorCode.Reference);

  return address;
};

export const createRange = (a: CellAddress, b: CellAddress): CellRange => ({
  from: {
    column: Math.min(a.column, b.column),
    row: Math.min(a.row, b.row),
  },
  to: { column: Math.max(a.column, b.column), row: Math.max(a.row, b.row) },
});

export const isInRange = (
  { from, to }: CellRange,
  { column, row }: CellAddress,
) =>
  column >= from.column &&
  column <= to.column &&
  row >= from.row &&
  row <= to.row;

export const getRangeSize = ({ from, to }: CellRange) => ({
  columns: to.column - from.column + 1,
  rows: to.row - from.row + 1,
});

export const getRangeAddresses = (range: CellRange) => {
  const { columns, rows } = getRangeSize(range);

  return Array.from({ length: columns * rows }, (_, index): CellAddress => ({
    column: range.from.column + (index % columns),
    row: range.from.row + Math.floor(index / columns),
  }));
};
