import { LogBlock } from './create-logs';

const findPosition = (offsets: Uint32Array, offset: number, from: number) => {
  let start = from;
  let end = offsets.length - 1;

  while (end - start > 1) {
    const middle = (start + end) >> 1;

    if (offsets[middle] <= offset) start = middle;
    else end = middle;
  }

  return start;
};

export const getBlockLine = ({ text, offsets }: LogBlock, position: number) =>
  text.slice(offsets[position], offsets[position + 1] - 1);

const hasMatch = (matcher: RegExp, text: string) => {
  matcher.lastIndex = 0;

  return matcher.test(text);
};

export const findBlockPositions = (block: LogBlock, matcher: RegExp) => {
  const { text, offsets } = block;
  const linesCount = offsets.length - 1;
  const positions: number[] = [];
  let position = 0;

  while (position < linesCount) {
    matcher.lastIndex = offsets[position];

    const match = matcher.exec(text);

    if (!match) break;

    position = findPosition(offsets, match.index, position);

    const isInsideLine = match.index + match[0].length < offsets[position + 1];

    if (isInsideLine || hasMatch(matcher, getBlockLine(block, position)))
      positions.push(position);

    position += 1;
  }

  return positions;
};
