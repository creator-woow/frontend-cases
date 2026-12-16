import { ID } from 'shared/types';

export interface Stock {
  id: ID;
  code: string;
  openPrice: number;
}

export const enum StockOrder {
  Movers = 'movers',
  Growth = 'growth',
  Fall = 'fall',
  Code = 'code',
}
