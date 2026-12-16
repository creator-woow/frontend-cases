'use client';

import { FC, useMemo, useState } from 'react';
import { Virtuoso } from 'react-virtuoso';

import {
  Customer,
  CUSTOMER_FIELD_LABELS,
  CUSTOMER_FIELDS,
  CustomerField,
  DateOrder,
  hasErrors,
  isOnlyDuplicate,
  normalizeCustomer,
} from 'entities/customer';
import { ID } from 'shared/types';
import {
  clsx,
  downloadText,
  formatInteger,
  pluralize,
  stringifyCsv,
} from 'shared/lib';
import { Button, ButtonColor, ButtonVariant, Segmented } from 'shared/ui';

import { CUSTOMER_ROW_GRID, CustomerRow } from './customer-row';

const enum ReviewFilter {
  Problems = 'problems',
  All = 'all',
}

const LIST_HEIGHT = 520;
const EXPORT_HEADER = ['name', 'email', 'order_total', 'last_order'];

interface ReviewStepProps {
  customers: Customer[];
  dateOrder: DateOrder;
  onValueChange: (id: ID, field: CustomerField, value: string) => void;
  onDuplicatesRemove: () => void;
  onReset: () => void;
}

const getProblemIds = (customers: Customer[]) =>
  new Set(customers.filter(hasErrors).map(({ id }) => id));

export const ReviewStep: FC<ReviewStepProps> = ({
  customers,
  dateOrder,
  onValueChange,
  onDuplicatesRemove,
  onReset,
}) => {
  const [filter, setFilter] = useState(ReviewFilter.Problems);
  const [reviewIds, setReviewIds] = useState(() => getProblemIds(customers));

  const readyCustomers = useMemo(
    () => customers.filter((customer) => !hasErrors(customer)),
    [customers],
  );
  const duplicatesCount = useMemo(
    () => customers.filter(isOnlyDuplicate).length,
    [customers],
  );
  const visibleCustomers = useMemo(
    () =>
      filter === ReviewFilter.All
        ? customers
        : customers.filter(
            (customer) => reviewIds.has(customer.id) || hasErrors(customer),
          ),
    [customers, filter, reviewIds],
  );

  const problemsCount = customers.length - readyCustomers.length;

  const handleFilterChange = (value: ReviewFilter) => {
    setReviewIds(getProblemIds(customers));
    setFilter(value);
  };

  const handleDownload = () =>
    downloadText(
      stringifyCsv([
        EXPORT_HEADER,
        ...readyCustomers.map((customer) =>
          normalizeCustomer(customer, dateOrder),
        ),
      ]),
      'customers-clean.csv',
    );

  return (
    <div className='flex flex-col gap-5'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1' aria-live='polite'>
          <h2 className='text-2xl font-bold tabular-nums'>
            {pluralize(readyCustomers.length, 'row', 'rows')} ready
          </h2>
          <p
            className={clsx(
              'font-medium',
              problemsCount > 0 ? 'text-destructive' : 'text-success',
            )}
          >
            {problemsCount > 0
              ? `${pluralize(problemsCount, 'row needs', 'rows need')} a fix`
              : 'Every row is clean'}
          </p>
        </div>
        <div className='flex flex-wrap gap-3'>
          {duplicatesCount > 0 && (
            <Button
              variant={ButtonVariant.Outlined}
              color={ButtonColor.Default}
              onClick={onDuplicatesRemove}
            >
              Remove {pluralize(duplicatesCount, 'duplicate', 'duplicates')}
            </Button>
          )}
          <Button onClick={handleDownload}>Download clean rows</Button>
        </div>
      </div>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Segmented
          options={[
            {
              label: `Problems ${formatInteger(problemsCount)}`,
              value: ReviewFilter.Problems,
            },
            {
              label: `All ${formatInteger(customers.length)}`,
              value: ReviewFilter.All,
            },
          ]}
          value={filter}
          onChange={handleFilterChange}
        />
        <Button
          variant={ButtonVariant.Text}
          color={ButtonColor.Default}
          onClick={onReset}
        >
          Start over
        </Button>
      </div>
      <div className='overflow-hidden rounded-lg border border-solid'>
        <div
          className={clsx(
            CUSTOMER_ROW_GRID,
            'hidden border-b border-solid bg-muted py-2.5 text-sm font-medium md:grid',
          )}
        >
          <p>Line</p>
          {CUSTOMER_FIELDS.map((field) => (
            <p key={field}>{CUSTOMER_FIELD_LABELS[field]}</p>
          ))}
        </div>
        {visibleCustomers.length > 0 ? (
          <Virtuoso
            style={{ height: LIST_HEIGHT }}
            data={visibleCustomers}
            computeItemKey={(_, { id }) => id}
            itemContent={(_, customer) => (
              <CustomerRow
                customer={customer}
                isInReview={
                  filter === ReviewFilter.Problems && reviewIds.has(customer.id)
                }
                onChange={onValueChange}
              />
            )}
          />
        ) : (
          <p className='px-4 py-16 text-center'>
            Nothing left to fix. Download the clean rows.
          </p>
        )}
      </div>
    </div>
  );
};
