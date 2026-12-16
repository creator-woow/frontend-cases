import { FC, Suspense } from 'react';

import { Chat } from 'widgets/chat';

export const ChatPage: FC = () => (
  <Suspense>
    <Chat />
  </Suspense>
);
