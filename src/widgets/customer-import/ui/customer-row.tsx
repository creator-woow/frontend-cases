'use client';

import { memo } from 'react';

import {
  Customer,
  CUSTOMER_FIELDS,
  CustomerField,
  hasErrors,
} from 'entities/customer';
import { ID } from 'shared/types';
import { clsx } from 'shared/lib';

import { CustomerCell } from './customer-cell';

interface CustomerRowProps {
  customer: Customer;
  isInReview: boolean;
  onChange: (id: ID, field: CustomerField, value: string) => void;
}

export const CUSTOMER_ROW_GRID =
  'grid grid-cols-1 gap-x-4 gap-y-2 px-4 md:grid-cols-[4rem_1.2fr_1.8fr_1fr_1fr]';

export const CustomerRow = memo<CustomerRowProps>(
  ({ customer, isInReview, onChange }) => {
    const isInvalid = hasErrors(customer);

    return (
      <div className={clsx(CUSTOMER_ROW_GRID, 'border-b border-solid py-2')}>
        <p className='py-1.5 text-sm tabular-nums text-foreground-secondary'>
          <span className='md:hidden'>Line </span>
          {customer.id}
          {isInReview && !isInvalid && (
            <span className='ml-2 font-semibold text-success md:ml-0 md:block'>
              Fixed
            </span>
          )}
        </p>
        {CUSTOMER_FIELDS.map((field) => (
          <CustomerCell
            key={field}
            customer={customer}
            field={field}
            isEditable={isInvalid || isInReview}
            onChange={(value) => onChange(customer.id, field, value)}
          />
        ))}
      </div>
    );
  },
);
