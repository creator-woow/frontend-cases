import { ColumnMapping, Customer, DateOrder } from 'entities/customer';
import { Nullable } from 'shared/types';

export interface ParsedFile {
  headers: string[];
  previewRows: string[][];
  rowsCount: number;
  delimiter: string;
  encoding: string;
  mapping: ColumnMapping;
  dateOrder: DateOrder;
  dateExample: Nullable<string>;
}

export const enum ImportRequestType {
  Parse = 'parse',
  Validate = 'validate',
}

export type ImportRequest =
  | { type: ImportRequestType.Parse; file: File }
  | {
      type: ImportRequestType.Validate;
      mapping: ColumnMapping;
      dateOrder: DateOrder;
    };

export type ImportResponse =
  { ok: true; data: ParsedFile | Customer[] } | { ok: false; message: string };
