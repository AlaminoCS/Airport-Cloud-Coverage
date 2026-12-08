export const DEFAULT_SIDE_LENGTH = 40;
export const MIN_SIDE_LENGTH = 20;
export const MAX_SIDE_LENGTH = 400;

export class SideLengthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SideLengthError';
  }
}

const INVALID_MESSAGE =
  'O lado do mapa deve ser um inteiro entre 20 e 400.';

/**
 * Validates map side length N (RN-04). Accepts only integers in [20, 400].
 * Pass `undefined` to get the default (40).
 */
export function parseSideLength(value: unknown = DEFAULT_SIDE_LENGTH): number {
  if (value === undefined || value === null) {
    return DEFAULT_SIDE_LENGTH;
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const coerced = Number(value);
    if (!Number.isInteger(coerced)) {
      throw new SideLengthError(INVALID_MESSAGE);
    }
    return assertRange(coerced);
  }

  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new SideLengthError(INVALID_MESSAGE);
  }

  return assertRange(value);
}

function assertRange(n: number): number {
  if (n < MIN_SIDE_LENGTH || n > MAX_SIDE_LENGTH) {
    throw new SideLengthError(INVALID_MESSAGE);
  }
  return n;
}
