'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import {
  ColumnMapping,
  Customer,
  CustomerField,
  DateOrder,
  isOnlyDuplicate,
  validateCustomers,
} from 'entities/customer';
import { ID, Nullable } from 'shared/types';

import { createImportClient, ImportClient } from '../api/import-client';
import { ParsedFile } from '../api/types';

export const useImport = () => {
  const clientRef = useRef<Nullable<ImportClient>>(null);
  const [parsedFile, setParsedFile] = useState<Nullable<ParsedFile>>(null);
  const [customers, setCustomers] = useState<Nullable<Customer[]>>(null);
  const [dateOrder, setDateOrder] = useState(DateOrder.DayFirst);
  const [errorMessage, setErrorMessage] = useState<Nullable<string>>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(
    () => () => {
      clientRef.current?.close();
      clientRef.current = null;
    },
    [],
  );

  const runTask = async (task: (client: ImportClient) => Promise<void>) => {
    clientRef.current ??= createImportClient();
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      await task(clientRef.current);
    } catch (err) {
      setErrorMessage((err as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  const openFile = (getFile: () => File) =>
    runTask(async (client) => {
      setParsedFile(await client.parse(getFile()));
    });

  const checkRows = (mapping: ColumnMapping, order: DateOrder) =>
    runTask(async (client) => {
      const validatedCustomers = await client.validate(mapping, order);

      setDateOrder(order);
      setCustomers(validatedCustomers);
    });

  const changeValue = useCallback(
    (id: ID, field: CustomerField, value: string) =>
      setCustomers(
        (prev) =>
          prev &&
          validateCustomers(
            prev.map((customer) =>
              customer.id === id
                ? {
                    ...customer,
                    values: { ...customer.values, [field]: value.trim() },
                  }
                : customer,
            ),
            dateOrder,
          ),
      ),
    [dateOrder],
  );

  const removeDuplicates = () =>
    setCustomers(
      (prev) => prev && prev.filter((customer) => !isOnlyDuplicate(customer)),
    );

  const reset = () => {
    setParsedFile(null);
    setCustomers(null);
    setErrorMessage(null);
  };

  return {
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
  };
};
