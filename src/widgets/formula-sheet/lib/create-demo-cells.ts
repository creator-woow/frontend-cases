import { CellChange } from 'entities/sheet';
import { createRandom, pickRandom } from 'shared/lib';

const SEED = 77;
const ORDERS_COUNT = 10_000;
const LAST_ROW = ORDERS_COUNT + 1;
const FIRST_ORDER = 10_001;

const HEADERS = [
  'Order',
  'Product',
  'Price',
  'Quantity',
  'Net',
  'Tax',
  'Total',
  'Running total',
];

const PRODUCTS = [
  'Desk lamp',
  'Office chair',
  'Standing desk',
  'Monitor arm',
  'Bookshelf',
  'Filing cabinet',
  'Whiteboard',
];

const SUMMARY = [
  ['Tax rate, %', '20'],
  ['Revenue', `=SUM(G2:G${LAST_ROW})`],
  ['Average order', `=AVERAGE(G2:G${LAST_ROW})`],
  ['Largest order', `=MAX(G2:G${LAST_ROW})`],
  ['Orders', `=COUNT(C2:C${LAST_ROW})`],
  ['Goal', '10000000'],
  ['Left to goal', '=IF(J2>=J6,"Reached",J6-J2)'],
];

const SUMMARY_COLUMN = 8;

const createRowCells = (inputs: string[], row: number, firstColumn = 0) =>
  inputs.map((input, index): CellChange => ({
    address: { column: firstColumn + index, row },
    input,
  }));

export const createDemoCells = () => {
  const random = createRandom(SEED);

  const createOrder = (index: number) => {
    const row = index + 2;

    return [
      `A-${FIRST_ORDER + index}`,
      pickRandom(PRODUCTS, random()),
      (15 + random() ** 2 * 320).toFixed(2),
      String(1 + Math.floor(random() * 12)),
      `=C${row}*D${row}`,
      `=E${row}*$J$1/100`,
      `=E${row}+F${row}`,
      index === 0 ? `=G${row}` : `=H${row - 1}+G${row}`,
    ];
  };

  return [
    ...createRowCells(HEADERS, 0),
    ...Array.from({ length: ORDERS_COUNT }, (_, index) =>
      createRowCells(createOrder(index), index + 1),
    ).flat(),
    ...SUMMARY.flatMap((inputs, row) =>
      createRowCells(inputs, row, SUMMARY_COLUMN),
    ),
  ];
};
