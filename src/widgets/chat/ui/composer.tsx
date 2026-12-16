'use client';

import { FC, KeyboardEvent } from 'react';

import { Conversation } from 'entities/conversation';
import { SendIcon } from 'shared/icons';
import { useMediaQuery } from 'shared/lib';
import { Button, ButtonColor, ButtonVariant, Input } from 'shared/ui';

import { changeDraft, sendDraft } from '../lib/chat-store';

const QUICK_REPLIES = [
  'Your bike is ready for pickup.',
  'Could you send a photo?',
  "I'll check and get back to you today.",
];

const FIELD_SIZE = { minRows: 1, maxRows: 6 };

interface ComposerProps {
  conversation: Conversation;
  onSend: () => void;
}

export const Composer: FC<ComposerProps> = ({
  conversation: { id, name, draft },
  onSend,
}) => {
  const isTouch = useMediaQuery('(pointer: coarse)');

  const isEmpty = !draft.trim();

  const handleSend = () => {
    if (isEmpty) return;

    sendDraft(id);
    onSend();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing || isTouch)
      return;

    e.preventDefault();
    handleSend();
  };

  return (
    <div className='flex flex-col gap-3 border-t border-solid bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-5'>
      {isEmpty && (
        <div
          role='group'
          aria-label='Quick replies'
          className='-mx-3 flex gap-2 overflow-x-auto px-3 [scrollbar-width:none] md:-mx-5 md:px-5'
        >
          {QUICK_REPLIES.map((text) => (
            <Button
              key={text}
              className='shrink-0 font-normal'
              variant={ButtonVariant.Outlined}
              color={ButtonColor.Default}
              onClick={() => changeDraft(id, text)}
            >
              {text}
            </Button>
          ))}
        </div>
      )}
      <div className='flex items-end gap-2'>
        <Input.TextArea
          aria-label={`Message to ${name}`}
          placeholder='Write a message'
          autoSize={FIELD_SIZE}
          value={draft}
          onChange={(e) => changeDraft(id, e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Button
          className='shrink-0'
          title='Send message'
          icon={<SendIcon />}
          disabled={isEmpty}
          onClick={handleSend}
        />
      </div>
    </div>
  );
};
