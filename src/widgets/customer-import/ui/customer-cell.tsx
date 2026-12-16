'use client';

import { FC, KeyboardEvent, useState } from 'react';

import {
  Customer,
  CUSTOMER_FIELD_LABELS,
  CustomerField,
} from 'entities/customer';
import { Input } from 'shared/ui';

interface CustomerCellProps {
  customer: Customer;
  field: CustomerField;
  isEditable: boolean;
  onChange: (value: string) => void;
}

export const CustomerCell: FC<CustomerCellProps> = ({
  customer,
  field,
  isEditable,
  onChange,
}) => {
  const value = customer.values[field];
  const error = customer.errors[field];
  const [draft, setDraft] = useState(value);

  const handleBlur = () => {
    if (draft.trim() !== value) onChange(draft);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') e.currentTarget.blur();
    if (e.key === 'Escape') setDraft(value);
  };

  if (!isEditable) return <p className='truncate py-1.5'>{value}</p>;

  return (
    <div className='flex min-w-0 flex-col gap-1'>
      <Input
        size='small'
        aria-label={`${CUSTOMER_FIELD_LABELS[field]}, line ${customer.id}`}
        aria-invalid={!!error}
        status={error && 'error'}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
      {error && <p className='text-sm text-destructive'>{error}</p>}
    </div>
  );
};
