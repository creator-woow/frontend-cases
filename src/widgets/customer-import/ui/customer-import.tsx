'use client';

import { FC } from 'react';

import { useImport } from '../lib/use-import';
import { ColumnsStep } from './columns-step';
import { FileStep } from './file-step';
import { ReviewStep } from './review-step';

export const CustomerImport: FC = () => {
  const {
    parsedFile,
    customers,
    dateOrder,
    errorMessage,
    isProcessing,
    openFile,
    checkRows,
    changeValue,
    removeDuplicates,
    reset,
  } = useImport();

  if (customers)
    return (
      <ReviewStep
        customers={customers}
        dateOrder={dateOrder}
        onValueChange={changeValue}
        onDuplicatesRemove={removeDuplicates}
        onReset={reset}
      />
    );

  if (parsedFile)
    return (
      <ColumnsStep
        parsedFile={parsedFile}
        isProcessing={isProcessing}
        onSubmit={checkRows}
        onCancel={reset}
      />
    );

  return (
    <FileStep
      isProcessing={isProcessing}
      errorMessage={errorMessage}
      onFileOpen={openFile}
    />
  );
};
