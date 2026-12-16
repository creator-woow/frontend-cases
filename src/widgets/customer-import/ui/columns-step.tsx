'use client';

import { FC, useState } from 'react';

import {
  ColumnMapping,
  CUSTOMER_FIELD_LABELS,
  CUSTOMER_FIELDS,
  CustomerField,
  DateOrder,
} from 'entities/customer';
import { pluralize } from 'shared/lib';
import {
  Button,
  ButtonColor,
  ButtonVariant,
  Segmented,
  Select,
} from 'shared/ui';

import { ParsedFile } from '../api/types';

const DELIMITER_LABELS: Record<string, string> = {
  ',': 'commas',
  ';': 'semicolons',
  '\t': 'tabs',
  '|': 'vertical bars',
};

const DATE_ORDERS = [
  { label: '31/12/2026', value: DateOrder.DayFirst },
  { label: '12/31/2026', value: DateOrder.MonthFirst },
];

interface ColumnsStepProps {
  parsedFile: ParsedFile;
  isProcessing: boolean;
  onSubmit: (mapping: ColumnMapping, dateOrder: DateOrder) => void;
  onCancel: () => void;
}

export const ColumnsStep: FC<ColumnsStepProps> = ({
  parsedFile,
  isProcessing,
  onSubmit,
  onCancel,
}) => {
  const { headers, previewRows, rowsCount, delimiter, encoding, dateExample } =
    parsedFile;
  const [mapping, setMapping] = useState(parsedFile.mapping);
  const [dateOrder, setDateOrder] = useState(parsedFile.dateOrder);

  const isComplete = CUSTOMER_FIELDS.every((field) => mapping[field] !== null);

  const options = headers.map((header, index) => ({
    label: header || `Column ${index + 1}`,
    value: index,
  }));

  const getPreview = (field: CustomerField) => {
    const index = mapping[field];

    return index === null ? [] : previewRows.map((row) => row[index]);
  };

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-2xl font-bold'>Match the columns</h2>
        <p className='text-foreground-secondary'>
          {pluralize(rowsCount, 'row', 'rows')}, separated by{' '}
          {DELIMITER_LABELS[delimiter]}, {encoding}. Columns with familiar names
          are matched already.
        </p>
      </div>
      <div className='grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4'>
        {CUSTOMER_FIELDS.map((field) => (
          <div key={field} className='flex min-w-0 flex-col gap-2'>
            <label htmlFor={field} className='font-semibold'>
              {CUSTOMER_FIELD_LABELS[field]}
            </label>
            <Select
              id={field}
              placeholder='Choose a column'
              options={options}
              value={mapping[field]}
              onChange={(value) =>
                setMapping((prev) => ({ ...prev, [field]: value }))
              }
            />
            <ul className='text-sm leading-relaxed text-foreground-secondary'>
              {getPreview(field).map((value, index) => (
                <li key={index} className='truncate'>
                  {value || 'empty'}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
        <Segmented
          options={DATE_ORDERS}
          value={dateOrder}
          onChange={setDateOrder}
        />
        <p className='text-sm'>
          {dateExample
            ? `The file has ${dateExample}, so the order is clear.`
            : 'Dates in this file can be read both ways. Please pick one.'}
        </p>
      </div>
      <div className='flex flex-wrap gap-3'>
        <Button
          disabled={!isComplete}
          loading={isProcessing}
          onClick={() => onSubmit(mapping, dateOrder)}
        >
          Check {pluralize(rowsCount, 'row', 'rows')}
        </Button>
        <Button
          variant={ButtonVariant.Outlined}
          color={ButtonColor.Default}
          onClick={onCancel}
        >
          Choose another file
        </Button>
      </div>
    </div>
  );
};
