import { createRandom } from 'shared/lib/random';

import { LOGS_COUNT, LOGS_DURATION, LOGS_START } from '../const';
import { LogLevel } from '../types';
import { createIncidentMessage, createMessage } from './create-message';

const SEED = 4242;
const ERROR_SHARE = 0.004;
const WARNING_SHARE = 0.035;
const INCIDENT_START = 0.594;
const INCIDENT_END = 0.612;
const INCIDENT_SHARE = 0.3;

export const BLOCK_SIZE = 2000;

export interface LogBlock {
  text: string;
  offsets: Uint32Array;
}

const getLevel = (value: number) => {
  if (value < ERROR_SHARE) return LogLevel.Error;
  if (value < ERROR_SHARE + WARNING_SHARE) return LogLevel.Warning;

  return LogLevel.Info;
};

export const createLogs = () => {
  const random = createRandom(SEED);
  const times = new Float64Array(LOGS_COUNT);
  const levels = new Uint8Array(LOGS_COUNT);

  const createLine = (line: number) => {
    const position = line / LOGS_COUNT;
    const isIncident =
      position > INCIDENT_START &&
      position < INCIDENT_END &&
      random() < INCIDENT_SHARE;

    levels[line] = isIncident ? LogLevel.Error : getLevel(random());
    times[line] = LOGS_START + ((line + random()) / LOGS_COUNT) * LOGS_DURATION;

    return isIncident
      ? createIncidentMessage(random)
      : createMessage(levels[line], random);
  };

  const createBlock = (index: number): LogBlock => {
    const lines = Array.from({ length: BLOCK_SIZE }, (_, position) =>
      createLine(index * BLOCK_SIZE + position),
    );
    const offsets = new Uint32Array(BLOCK_SIZE + 1);

    lines.forEach((text, position) => {
      offsets[position + 1] = offsets[position] + text.length + 1;
    });

    return { text: lines.join('\n'), offsets };
  };

  const blocks = Array.from({ length: LOGS_COUNT / BLOCK_SIZE }, (_, index) =>
    createBlock(index),
  );

  return { blocks, times, levels };
};

export type Logs = ReturnType<typeof createLogs>;
