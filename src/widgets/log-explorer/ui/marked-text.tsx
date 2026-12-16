import { FC } from 'react';

import { createMatcher, LogQuery } from 'entities/log';

interface MarkedTextProps {
  text: string;
  query: LogQuery;
}

export const MarkedText: FC<MarkedTextProps> = ({ text, query }) => {
  const matcher = createMatcher(query);
  const match = matcher?.exec(text);

  if (!match?.[0]) return text;

  const end = match.index + match[0].length;

  return (
    <>
      {text.slice(0, match.index)}
      <mark className='rounded-sm bg-[hsl(48_100%_70%)] text-inherit'>
        {match[0]}
      </mark>
      {text.slice(end)}
    </>
  );
};
