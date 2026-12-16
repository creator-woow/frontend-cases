import { ID } from 'shared/types';

export const enum SaleNoticeType {
  Taken = 'taken',
  Expired = 'expired',
  Limit = 'limit',
}

export type SaleNotice =
  | { type: SaleNoticeType.Taken; ids: ID[]; offeredIds: ID[] }
  | { type: SaleNoticeType.Expired }
  | { type: SaleNoticeType.Limit };
