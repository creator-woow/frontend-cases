import { createStocks, HISTORY_LENGTH, STOCKS_COUNT } from 'entities/stock';
import { ID } from 'shared/types';

import { PriceBatch } from './types';

export const createPriceFeed = () => {
  const worker = new Worker(new URL('./prices.worker.ts', import.meta.url));
  const stocks = createStocks();
  const livePrices = Float32Array.from(stocks, ({ openPrice }) => openPrice);
  const shownPrices = Float32Array.from(livePrices);
  const history = new Float32Array(STOCKS_COUNT * HISTORY_LENGTH);
  let receivedCount = 0;
  let sentAt = Date.now();

  const fillHistory = () =>
    stocks.forEach(({ id }) =>
      history.fill(
        livePrices[id],
        id * HISTORY_LENGTH,
        (id + 1) * HISTORY_LENGTH,
      ),
    );

  worker.onmessage = ({ data }: MessageEvent<PriceBatch>) => {
    const { ids, prices } = data;

    for (let index = 0; index < ids.length; index += 1)
      livePrices[ids[index]] = prices[index];

    if (receivedCount === 0) fillHistory();

    receivedCount += ids.length;
    sentAt = data.sentAt;
  };

  return {
    stocks,
    setRate: (rate: number) => worker.postMessage(rate),
    showLatest: () => shownPrices.set(livePrices),
    saveHistory: () => {
      history.copyWithin(0, 1);
      stocks.forEach(({ id }) => {
        history[(id + 1) * HISTORY_LENGTH - 1] = livePrices[id];
      });
    },
    getPrice: (id: ID) => shownPrices[id],
    getChange: (id: ID) => shownPrices[id] / stocks[id].openPrice - 1,
    getHistory: (id: ID) =>
      history.subarray(id * HISTORY_LENGTH, (id + 1) * HISTORY_LENGTH),
    getReceivedCount: () => receivedCount,
    getDelay: () => Math.max(0, Date.now() - sentAt),
    close: () => worker.terminate(),
  };
};

export type PriceFeed = ReturnType<typeof createPriceFeed>;
