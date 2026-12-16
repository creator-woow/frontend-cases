import { CellValue } from '../types';

const NUMBER_PATTERN = /^[-+]?(\d+|\d{1,3}(,\d{3})+)?(\.\d+)?$/;

export const isFormula = (input: string) => input.trimStart().startsWith('=');

export const readInput = (input: string): CellValue => {
  const text = input.trim();

  if (text === '') return null;

  return NUMBER_PATTERN.test(text) && /\d/.test(text)
    ? Number(text.replaceAll(',', ''))
    : input;
};
