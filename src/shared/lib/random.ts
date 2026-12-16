const MULTIPLIER = 48271;
const MODULUS = 2147483647;

export const createRandom = (seed: number) => {
  let state = seed;

  return () => {
    state = (state * MULTIPLIER) % MODULUS;
    return state / MODULUS;
  };
};

export const pickRandom = <T>(items: readonly T[], value: number): T =>
  items[Math.floor(value * items.length)];
