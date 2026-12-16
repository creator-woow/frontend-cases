const DELIMITERS = [',', ';', '\t', '|'];
const HEADER_SAMPLE_LENGTH = 5000;
const FORMULA_START = /^[=+\-@\t\r]/;

const countInFirstLine = (text: string, symbol: string) => {
  let count = 0;
  let isQuoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (char === '"') isQuoted = !isQuoted;
    else if (!isQuoted && char === '\n') break;
    else if (!isQuoted && char === symbol) count += 1;
  }

  return count;
};

export const detectDelimiter = (text: string) => {
  const sample = text.slice(0, HEADER_SAMPLE_LENGTH);

  return DELIMITERS.reduce((best, delimiter) =>
    countInFirstLine(sample, delimiter) > countInFirstLine(sample, best)
      ? delimiter
      : best,
  );
};

export const parseCsv = (text: string, delimiter: string) => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let isQuoted = false;

  const finishCell = () => {
    row.push(cell.trim());
    cell = '';
  };

  const finishRow = () => {
    finishCell();
    if (row.some(Boolean)) rows.push(row);
    row = [];
  };

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (isQuoted) {
      if (char !== '"') {
        cell += char;
      } else if (text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        isQuoted = false;
      }
    } else if (char === '"' && cell.trim() === '') {
      cell = '';
      isQuoted = true;
    } else if (char === delimiter) {
      finishCell();
    } else if (char === '\n') {
      finishRow();
    } else if (char !== '\r') {
      cell += char;
    }
  }

  if (cell || row.length > 0) finishRow();

  return rows;
};

const escapeCell = (value: string) => {
  const safeValue = FORMULA_START.test(value) ? `'${value}` : value;

  return /[",\n\r]/.test(safeValue)
    ? `"${safeValue.replaceAll('"', '""')}"`
    : safeValue;
};

export const stringifyCsv = (rows: string[][]) =>
  rows.map((row) => row.map(escapeCell).join(',')).join('\r\n');
