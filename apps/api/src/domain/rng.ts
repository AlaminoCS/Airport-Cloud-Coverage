export type RandomIntFn = (minInclusive: number, maxInclusive: number) => number;

export const defaultRandomInt: RandomIntFn = (minInclusive, maxInclusive) => {
  const min = Math.ceil(minInclusive);
  const max = Math.floor(maxInclusive);
  return Math.floor(Math.random() * (max - min + 1)) + min;
};
