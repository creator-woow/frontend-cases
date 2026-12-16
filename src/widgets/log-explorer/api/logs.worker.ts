import {
  BLOCK_SIZE,
  createLogs,
  createMatcher,
  findBlockPositions,
  getBlockLine,
  LOG_LEVELS,
  LogLevel,
  LogLine,
  LogQuery,
  LOGS_COUNT,
  LOGS_DURATION,
  LOGS_START,
} from 'entities/log';

import {
  HISTOGRAM_LENGTH,
  LogRequest,
  LogRequestType,
  LogResponse,
  LogResponseType,
} from './types';

const PROGRESS_INTERVAL = 50;

const { blocks, times, levels } = createLogs();
const foundLines = new Uint32Array(LOGS_COUNT);
const pauseChannel = new MessageChannel();

let foundCount = 0;
let searchId = 0;

const respond = (response: LogResponse) => self.postMessage(response);

const pause = () =>
  new Promise<void>((resolve) => {
    pauseChannel.port1.onmessage = () => resolve();
    pauseChannel.port2.postMessage(null);
  });

const getColumn = (time: number) =>
  Math.floor(((time - LOGS_START) / LOGS_DURATION) * HISTOGRAM_LENGTH);

const ALL_POSITIONS = Array.from({ length: BLOCK_SIZE }, (_, index) => index);

const search = async (id: number, query: LogQuery) => {
  const startedAt = performance.now();
  const matcher = createMatcher(query);
  const isEveryLevel = query.levels.length === LOG_LEVELS.length;
  const histogram = new Array<number>(HISTOGRAM_LENGTH).fill(0);
  const errorHistogram = new Array<number>(HISTOGRAM_LENGTH).fill(0);
  let sentAt = startedAt;

  searchId = id;
  foundCount = 0;

  const addLine = (line: number) => {
    const column = getColumn(times[line]);

    if (!isEveryLevel && !query.levels.includes(levels[line])) return;

    foundLines[foundCount] = line;
    foundCount += 1;

    if (levels[line] === LogLevel.Error) errorHistogram[column] += 1;
    else histogram[column] += 1;
  };

  const sendProgress = (scannedCount: number) => {
    sentAt = performance.now();
    respond({
      type: LogResponseType.Progress,
      id,
      progress: {
        foundCount,
        scannedCount,
        histogram,
        errorHistogram,
        duration: sentAt - startedAt,
      },
    });
  };

  for (let index = 0; index < blocks.length; index += 1) {
    const positions = matcher
      ? findBlockPositions(blocks[index], matcher)
      : ALL_POSITIONS;

    positions.forEach((position) => addLine(index * BLOCK_SIZE + position));

    if (performance.now() - sentAt > PROGRESS_INTERVAL) {
      sendProgress((index + 1) * BLOCK_SIZE);
      await pause();
      if (searchId !== id) return;
    }
  }

  sendProgress(LOGS_COUNT);
};

const readLine = (line: number): LogLine => ({
  line,
  time: times[line],
  level: levels[line],
  text: getBlockLine(blocks[Math.floor(line / BLOCK_SIZE)], line % BLOCK_SIZE),
});

const findTimePosition = (time: number) => {
  const position = foundLines
    .subarray(0, foundCount)
    .findIndex((line) => times[line] >= time);

  return position === -1 ? Math.max(0, foundCount - 1) : position;
};

self.onmessage = ({ data }: MessageEvent<LogRequest>) => {
  switch (data.type) {
    case LogRequestType.Search:
      search(data.id, data.query);
      break;
    case LogRequestType.ReadLines:
      if (data.id !== searchId) return;

      respond({
        type: LogResponseType.Lines,
        id: data.id,
        from: data.from,
        lines: Array.from(
          foundLines.subarray(data.from, Math.min(data.to, foundCount)),
          readLine,
        ),
      });
      break;
    case LogRequestType.FindTime:
      respond({
        type: LogResponseType.Position,
        id: data.id,
        position: findTimePosition(data.time),
      });
  }
};
