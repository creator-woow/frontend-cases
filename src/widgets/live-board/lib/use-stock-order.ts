'use client';

import { useEffect, useState } from 'react';

import { sortStocks, Stock, StockOrder } from 'entities/stock';

import { PriceFeed } from '../api/price-feed';

const SORT_INTERVAL = 700;

export const useStockOrder = (
  feed: PriceFeed,
  order: StockOrder,
  isFrozen: boolean,
) => {
  const [stocks, setStocks] = useState<Stock[]>(feed.stocks);

  useEffect(() => {
    if (isFrozen) return;

    const updateOrder = () =>
      setStocks(sortStocks(feed.stocks, order, ({ id }) => feed.getChange(id)));

    updateOrder();

    const timer = setInterval(updateOrder, SORT_INTERVAL);

    return () => clearInterval(timer);
  }, [feed, order, isFrozen]);

  return stocks;
};
