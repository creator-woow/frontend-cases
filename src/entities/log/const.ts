import { LogLevel } from './types';

export const LOGS_COUNT = 1_000_000;

export const LOGS_START = Date.UTC(2026, 10, 24);

export const LOGS_DURATION = 24 * 60 * 60 * 1000;

export const LOG_LEVELS = [LogLevel.Info, LogLevel.Warning, LogLevel.Error];

export const LOG_LEVEL_LABELS: Record<LogLevel, string> = {
  [LogLevel.Info]: 'Info',
  [LogLevel.Warning]: 'Warning',
  [LogLevel.Error]: 'Error',
};
