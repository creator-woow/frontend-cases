import { ColumnMapping, Customer, DateOrder } from 'entities/customer';

import {
  ImportRequest,
  ImportRequestType,
  ImportResponse,
  ParsedFile,
} from './types';

export const createImportClient = () => {
  const worker = new Worker(new URL('./import.worker.ts', import.meta.url));

  const request = <T extends ParsedFile | Customer[]>(message: ImportRequest) =>
    new Promise<T>((resolve, reject) => {
      worker.onmessage = ({ data }: MessageEvent<ImportResponse>) => {
        if (data.ok) resolve(data.data as T);
        else reject(new Error(data.message));
      };
      worker.onerror = () => reject(new Error('Could not read the file.'));
      worker.postMessage(message);
    });

  return {
    parse: (file: File) =>
      request<ParsedFile>({ type: ImportRequestType.Parse, file }),
    validate: (mapping: ColumnMapping, dateOrder: DateOrder) =>
      request<Customer[]>({
        type: ImportRequestType.Validate,
        mapping,
        dateOrder,
      }),
    close: () => worker.terminate(),
  };
};

export type ImportClient = ReturnType<typeof createImportClient>;
