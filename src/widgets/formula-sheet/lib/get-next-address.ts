import { CellAddress, COLUMNS_COUNT, ROWS_COUNT } from 'entities/sheet';

const PAGE_ROWS = 12;

const MOVES: Record<string, CellAddress> = {
  ArrowUp: { column: 0, row: -1 },
  ArrowDown: { column: 0, row: 1 },
  ArrowLeft: { column: -1, row: 0 },
  ArrowRight: { column: 1, row: 0 },
  PageUp: { column: 0, row: -PAGE_ROWS },
  PageDown: { column: 0, row: PAGE_ROWS },
};

const FAR_MOVES: Record<string, CellAddress> = {
  ArrowUp: { column: 0, row: -ROWS_COUNT },
  ArrowDown: { column: 0, row: ROWS_COUNT },
  ArrowLeft: { column: -COLUMNS_COUNT, row: 0 },
  ArrowRight: { column: COLUMNS_COUNT, row: 0 },
  Home: { column: -COLUMNS_COUNT, row: -ROWS_COUNT },
  End: { column: COLUMNS_COUNT, row: ROWS_COUNT },
};

const limit = (value: number, count: number) =>
  Math.min(count - 1, Math.max(0, value));

export const getNextAddress = (
  { column, row }: CellAddress,
  key: string,
  isFar: boolean,
) => {
  const move = (isFar ? FAR_MOVES : MOVES)[key];

  if (!move) return null;

  return {
    column: limit(column + move.column, COLUMNS_COUNT),
    row: limit(row + move.row, ROWS_COUNT),
  };
};
