interface RowRangeParams {
  scrollTop: number;
  viewportHeight: number;
  rowHeight: number;
  rowsCount: number;
  overscan: number;
}

export const getRowRange = ({
  scrollTop,
  viewportHeight,
  rowHeight,
  rowsCount,
  overscan,
}: RowRangeParams) => {
  const first = Math.floor(scrollTop / rowHeight) - overscan;
  const last = Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan;
  const end = Math.min(rowsCount, Math.max(0, last));

  return { start: Math.min(end, Math.max(0, first)), end };
};
