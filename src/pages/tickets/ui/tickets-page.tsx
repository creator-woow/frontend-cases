import { FC } from 'react';

import { CaseLayout } from 'widgets/case-layout';
import { TicketSale } from 'widgets/ticket-sale';

export const TicketsPage: FC = () => (
  <CaseLayout
    title='10,000 seats, 24,000 buyers, one minute or so'
    description='Seats change hands hundreds of times a second while you choose yours. If someone takes a seat first, you get the closest free one instead of an error. The buyers are simulated.'
    sourcePath='widgets/ticket-sale'
  >
    <TicketSale />
  </CaseLayout>
);
