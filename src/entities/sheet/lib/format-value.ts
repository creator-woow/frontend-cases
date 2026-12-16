import { CellValue } from '../types';
import { FormulaError } from './formula-error';

const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });

export const formatValue = (value: CellValue) => {
  if (value === null) return '';
  if (value instanceof FormulaError) return value.code;
  if (typeof value === 'number') return numberFormat.format(value);

  return String(value);
};
