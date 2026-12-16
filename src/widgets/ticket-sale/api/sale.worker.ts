import { Nullable } from 'shared/types';

import { createSale, Sale } from './create-sale';
import {
  SaleRequest,
  SaleRequestType,
  SaleResponse,
  SaleResponseType,
} from './types';

const STEP_INTERVAL = 50;
const MIN_DELAY = 120;
const MAX_DELAY = 380;

let sale: Nullable<Sale> = null;

const respond = (response: SaleResponse) => self.postMessage(response);

const sendUpdate = () => {
  if (sale) respond({ type: SaleResponseType.Update, ...sale.step() });
};

const handleRequest = (request: SaleRequest) => {
  switch (request.type) {
    case SaleRequestType.Start:
      sale = createSale();
      break;
    case SaleRequestType.Hold:
      respond({
        type: SaleResponseType.HoldResult,
        ids: request.ids,
        isHeld: sale?.hold(request.ids) ?? false,
      });
      break;
    case SaleRequestType.Release:
      sale?.release(request.ids);
      break;
    case SaleRequestType.Buy:
      sale?.buy();
  }

  sendUpdate();
};

self.onmessage = ({ data }: MessageEvent<SaleRequest>) => {
  setTimeout(
    () => handleRequest(data),
    MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY),
  );
};

setInterval(sendUpdate, STEP_INTERVAL);
