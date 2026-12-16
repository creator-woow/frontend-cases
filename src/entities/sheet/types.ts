import { Nullable } from 'shared/types';

import { FormulaError } from './lib/formula-error';

export interface CellAddress {
  column: number;
  row: number;
}

export interface CellRange {
  from: CellAddress;
  to: CellAddress;
}

export interface CellChange {
  address: CellAddress;
  input: string;
}

export type CellValue = Nullable<number | string | boolean | FormulaError>;

export const enum ErrorCode {
  Syntax = '#ERROR!',
  Cycle = '#LOOP!',
  Division = '#DIV/0!',
  Reference = '#REF!',
  Value = '#VALUE!',
  Name = '#NAME?',
}

export const enum TokenType {
  Number = 'number',
  Text = 'text',
  Cell = 'cell',
  Name = 'name',
  Error = 'error',
  Symbol = 'symbol',
}

export interface Token {
  type: TokenType;
  text: string;
}

export const enum NodeType {
  Value = 0,
  Cell = 1,
  Range = 2,
  Operation = 3,
  Call = 4,
}

export type FormulaNode =
  | { type: NodeType.Value; value: CellValue }
  | { type: NodeType.Cell; address: CellAddress }
  | { type: NodeType.Range; range: CellRange }
  | {
      type: NodeType.Operation;
      operator: string;
      left: FormulaNode;
      right: FormulaNode;
    }
  | { type: NodeType.Call; name: string; args: FormulaNode[] };
