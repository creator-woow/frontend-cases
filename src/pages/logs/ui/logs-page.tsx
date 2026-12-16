import { FC } from 'react';

import { CaseLayout } from 'widgets/case-layout';
import { LogExplorer } from 'widgets/log-explorer';

export const LogsPage: FC = () => (
  <CaseLayout
    title='Search a million log lines as you type'
    description='Something broke that afternoon. Type “quickpay timeout”, see the spike, open a line and read what happened around it. Everything runs in your browser on generated logs.'
    sourcePath='widgets/log-explorer'
  >
    <LogExplorer />
  </CaseLayout>
);
