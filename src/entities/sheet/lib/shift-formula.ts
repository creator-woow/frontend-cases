import { CellAddress, ErrorCode, Token, TokenType } from '../types';
import { getColumnName, isInsideSheet, readAddress } from './address';
import { isFormula } from './read-input';
import { tokenize } from './tokenize';

const shiftAddress = (text: string, offset: CellAddress) => {
  const { address, columnLock, rowLock } = readAddress(text);
  const shifted = {
    column: address.column + (columnLock ? 0 : offset.column),
    row: address.row + (rowLock ? 0 : offset.row),
  };

  return isInsideSheet(shifted)
    ? `${columnLock}${getColumnName(shifted.column)}${rowLock}${shifted.row + 1}`
    : ErrorCode.Reference;
};

const formatToken = ({ type, text }: Token, offset: CellAddress) => {
  if (type === TokenType.Cell) return shiftAddress(text, offset);
  if (type === TokenType.Text) return `"${text}"`;

  return text;
};

export const shiftFormula = (input: string, offset: CellAddress) => {
  if (!isFormula(input)) return input;

  try {
    return `=${tokenize(input)
      .map((token) => formatToken(token, offset))
      .join('')}`;
  } catch {
    return input;
  }
};
