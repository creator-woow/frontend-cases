export interface PriceBatch {
  ids: Uint16Array<ArrayBuffer>;
  prices: Float32Array<ArrayBuffer>;
  sentAt: number;
}
