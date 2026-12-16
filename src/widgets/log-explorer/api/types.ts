import { LogLine, LogQuery } from 'entities/log';

export const HISTOGRAM_LENGTH = 96;

export interface SearchProgress {
  foundCount: number;
  scannedCount: number;
  duration: number;
  histogram: number[];
  errorHistogram: number[];
}

export const enum LogRequestType {
  Search = 'search',
  ReadLines = 'read-lines',
  FindTime = 'find-time',
}

export type LogRequest =
  | { type: LogRequestType.Search; id: number; query: LogQuery }
  | { type: LogRequestType.ReadLines; id: number; from: number; to: number }
  | { type: LogRequestType.FindTime; id: number; time: number };

export const enum LogResponseType {
  Progress = 'progress',
  Lines = 'lines',
  Position = 'position',
}

export type LogResponse =
  | { type: LogResponseType.Progress; id: number; progress: SearchProgress }
  | {
      type: LogResponseType.Lines;
      id: number;
      from: number;
      lines: LogLine[];
    }
  | { type: LogResponseType.Position; id: number; position: number };
