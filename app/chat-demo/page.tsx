import { FC } from 'react';
import { Metadata } from 'next';

import { ChatPage } from 'pages/chat';

export const metadata: Metadata = {
  title: 'Customer chat that survives a lost connection',
  description:
    'A chat for a bike workshop: drafts, read receipts, unread messages and messages that send themselves when the connection is back.',
};

const RoutingPage: FC = () => <ChatPage />;

export default RoutingPage;
