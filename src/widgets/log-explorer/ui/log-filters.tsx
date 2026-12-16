'use client';

import { FC } from 'react';

import { LOG_LEVEL_LABELS, LOG_LEVELS, LogQuery } from 'entities/log';
import { SearchIcon } from 'shared/icons';
import { Nullable } from 'shared/types';
import {
  Button,
  ButtonColor,
  ButtonSize,
  ButtonVariant,
  Input,
  Segmented,
  Switch,
} from 'shared/ui';

const EXAMPLES: Pick<LogQuery, 'text' | 'isRegex'>[] = [
  { text: 'quickpay timeout', isRegex: false },
  { text: 'from 10.3.', isRegex: false },
  { text: '(GET|POST) /cart .* [5-9]\\d\\d ms', isRegex: true },
];

const EVERY_LEVEL = -1;

const LEVEL_OPTIONS = [
  { label: 'All', value: EVERY_LEVEL },
  ...LOG_LEVELS.map((level) => ({
    label: `${LOG_LEVEL_LABELS[level]}s`.replace('Infos', 'Info'),
    value: level as number,
  })),
];

interface LogFiltersProps {
  query: LogQuery;
  errorMessage: Nullable<string>;
  onChange: (query: LogQuery) => void;
}

export const LogFilters: FC<LogFiltersProps> = ({
  query,
  errorMessage,
  onChange,
}) => {
  const { text, isRegex, levels } = query;

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center gap-x-5 gap-y-3'>
        <Input
          className='min-w-0 flex-[1_1_18rem]'
          aria-label='Search a million log lines'
          placeholder='Search a million lines'
          prefix={<SearchIcon className='text-foreground-secondary' />}
          allowClear
          spellCheck={false}
          status={errorMessage ? 'error' : undefined}
          value={text}
          onChange={(e) => onChange({ ...query, text: e.target.value })}
        />
        <label className='flex cursor-pointer items-center gap-2'>
          <Switch
            checked={isRegex}
            onChange={(value) => onChange({ ...query, isRegex: value })}
          />
          Regular expression
        </label>
        <Segmented
          options={LEVEL_OPTIONS}
          value={levels.length === 1 ? (levels[0] as number) : EVERY_LEVEL}
          onChange={(value) =>
            onChange({
              ...query,
              levels: value === EVERY_LEVEL ? LOG_LEVELS : [value],
            })
          }
        />
      </div>
      {errorMessage ? (
        <p role='alert' className='text-sm leading-8 text-destructive'>
          {errorMessage}
        </p>
      ) : (
        <div className='flex flex-wrap items-center gap-2 text-sm'>
          <span>Try</span>
          {EXAMPLES.map((example) => (
            <Button
              key={example.text}
              className='max-w-full truncate font-normal'
              variant={ButtonVariant.Outlined}
              color={ButtonColor.Default}
              size={ButtonSize.Small}
              onClick={() => onChange({ ...query, ...example })}
            >
              {example.text}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};
