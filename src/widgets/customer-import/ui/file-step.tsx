'use client';

import { ChangeEvent, DragEvent, FC, useState } from 'react';

import { Nullable } from 'shared/types';
import { clsx } from 'shared/lib';
import { Button } from 'shared/ui';

import { createSampleFile } from '../lib/create-sample';

interface FileStepProps {
  isProcessing: boolean;
  errorMessage: Nullable<string>;
  onFileOpen: (getFile: () => File) => void;
}

export const FileStep: FC<FileStepProps> = ({
  isProcessing,
  errorMessage,
  onFileOpen,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const [file] = e.dataTransfer.files;

    if (file) onFileOpen(() => file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) onFileOpen(() => file);
    e.target.value = '';
  };

  return (
    <div
      className={clsx(
        'flex min-h-[22rem] flex-col items-center justify-center gap-5 rounded-lg border-2 border-dashed px-5 py-10 text-center',
        isDragging && 'border-foreground bg-muted',
      )}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <p className='max-w-[44ch] text-lg'>
        Try the sample: 50,000 customers with mixed date formats, duplicates and
        typos.
      </p>
      <Button
        loading={isProcessing}
        onClick={() => onFileOpen(createSampleFile)}
      >
        Open the sample file
      </Button>
      <p>
        or drop your own CSV here,{' '}
        <label className='cursor-pointer font-medium underline underline-offset-4 focus-within:outline focus-within:outline-2'>
          choose a file
          <input
            type='file'
            accept='.csv,.txt,.tsv,text/csv'
            className='visually-hidden'
            onChange={handleFileChange}
          />
        </label>
      </p>
      <p className='text-sm text-foreground-secondary'>
        Your file stays in this browser, nothing is uploaded.
      </p>
      {errorMessage && (
        <p
          role='alert'
          className='rounded-md bg-destructive-light px-4 py-3 text-destructive'
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
};
