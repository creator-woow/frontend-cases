import { FC } from 'react';

import { CaseLayout } from 'widgets/case-layout';
import { LiveBoard } from 'widgets/live-board';

export const BoardPage: FC = () => (
  <CaseLayout
    title='A million price updates a second, and you can still click'
    description='The feed runs in the background and the screen draws only the latest prices, once per frame. Rows stay put while you point at them. The stocks and the feed are simulated.'
    sourcePath='widgets/live-board'
  >
    <LiveBoard />
  </CaseLayout>
);
