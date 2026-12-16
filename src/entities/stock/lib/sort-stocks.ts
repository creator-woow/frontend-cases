import { Stock, StockOrder } from '../types';

export const sortStocks = (
  stocks: Stock[],
  order: StockOrder,
  getChange: (stock: Stock) => number,
) => {
  if (order === StockOrder.Code) return stocks;

  const changes = stocks.map(getChange);

  const getWeight = ({ id }: Stock) => {
    if (order === StockOrder.Growth) return changes[id];
    if (order === StockOrder.Fall) return -changes[id];

    return Math.abs(changes[id]);
  };

  return [...stocks].sort((a, b) => getWeight(b) - getWeight(a));
};
