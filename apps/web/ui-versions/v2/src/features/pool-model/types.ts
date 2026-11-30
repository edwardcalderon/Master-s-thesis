export type Camera = { yaw: number; pitch: number };

export type PoolModelState = {
  reserveX: number;
  reserveY: number;
  referencePrice: number;
};

export const initialPoolModelState: Readonly<PoolModelState> = Object.freeze({
  reserveX: 10_000,
  reserveY: 10_000,
  referencePrice: 1
});
