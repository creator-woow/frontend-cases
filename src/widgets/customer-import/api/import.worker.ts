import {
  ColumnMapping,
  CUSTOMER_FIELDS,
  CustomerValues,
  DateOrder,
  guessDateOrder,
  guessMapping,
  validateCustomers,
} from 'entities/customer';
import { detectDelimiter, parseCsv } from 'shared/lib/csv';

import { readText } from './read-text';
import {
  ImportRequest,
  ImportRequestType,
  ImportResponse,
  ParsedFile,
} from './types';

const PREVIEW_ROWS_COUNT = 4;
const FIRST_DATA_LINE = 2;

let dataRows: string[][] = [];

const parseFile = async (file: File): Promise<ParsedFile> => {
  const { text, encoding } = await readText(file);
  const delimiter = detectDelimiter(text);
  const [headers, ...rows] = parseCsv(text, delimiter);

  if (!headers || rows.length === 0)
    throw new Error('This file has no rows under the header.');
  if (headers.length < 2)
    throw new Error('This does not look like a table. Export it as CSV first.');

  dataRows = rows;

  const mapping = guessMapping(headers);
  const { date } = mapping;
  const guess =
    date === null ? null : guessDateOrder(rows.map((row) => row[date] ?? ''));

  return {
    headers,
    previewRows: rows.slice(0, PREVIEW_ROWS_COUNT),
    rowsCount: rows.length,
    delimiter,
    encoding,
    mapping,
    dateOrder: guess?.order ?? DateOrder.DayFirst,
    dateExample: guess?.example ?? null,
  };
};

const getValues = (row: string[], mapping: ColumnMapping) =>
  Object.fromEntries(
    CUSTOMER_FIELDS.map((field) => [field, row[mapping[field] ?? -1] ?? '']),
  ) as CustomerValues;

const handleRequest = async (request: ImportRequest) => {
  if (request.type === ImportRequestType.Parse) return parseFile(request.file);

  return validateCustomers(
    dataRows.map((row, index) => ({
      id: index + FIRST_DATA_LINE,
      values: getValues(row, request.mapping),
    })),
    request.dateOrder,
  );
};

const respond = (response: ImportResponse) => self.postMessage(response);

self.onmessage = async ({ data }: MessageEvent<ImportRequest>) => {
  try {
    respond({ ok: true, data: await handleRequest(data) });
  } catch (err) {
    respond({
      ok: false,
      message: err instanceof Error ? err.message : 'Could not read the file.',
    });
  }
};
