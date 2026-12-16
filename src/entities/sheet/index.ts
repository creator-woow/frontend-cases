export { COLUMNS_COUNT, ERROR_MESSAGES, ROWS_COUNT } from './const';
export {
  createRange,
  formatAddress,
  getCellKey,
  getColumnName,
  getRangeAddresses,
  getRangeSize,
  isInRange,
  isInsideSheet,
} from './lib/address';
export { createSheet, type Sheet } from './lib/create-sheet';
export { formatValue } from './lib/format-value';
export { FormulaError } from './lib/formula-error';
export { getFormulaRanges } from './lib/get-formula-ranges';
export { isFormula } from './lib/read-input';
export { shiftFormula } from './lib/shift-formula';
export {
  ErrorCode,
  type CellAddress,
  type CellChange,
  type CellRange,
  type CellValue,
} from './types';
