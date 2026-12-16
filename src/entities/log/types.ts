export const enum LogLevel {
  Info = 0,
  Warning = 1,
  Error = 2,
}

export interface LogLine {
  line: number;
  time: number;
  level: LogLevel;
  text: string;
}

export interface LogQuery {
  text: string;
  isRegex: boolean;
  levels: LogLevel[];
}
