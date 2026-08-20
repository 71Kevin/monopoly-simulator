import type { RandomNumberGenerator } from '../../src/domain/random/RandomNumberGenerator';

/**
 * Deterministic test double for `RandomNumberGenerator`: replays a fixed
 * sequence of values, looping back to the start once exhausted.
 */
export class FakeRandomNumberGenerator implements RandomNumberGenerator {
  private callCount = 0;

  constructor(private readonly values: readonly number[]) {
    if (values.length === 0) {
      throw new Error('FakeRandomNumberGenerator requires at least one value.');
    }
  }

  next(): number {
    const value = this.values[this.callCount % this.values.length] as number;
    this.callCount++;
    return value;
  }
}

/**
 * An RNG whose value is always just under 1. Fed into the Fisher-Yates
 * shuffle used for turn ordering, it always keeps every element in its
 * original position (every swap candidate is the element itself) - useful
 * whenever a test needs a fully predictable turn order without hand-tracing
 * the shuffle algorithm.
 */
export function orderPreservingRng(): RandomNumberGenerator {
  return new FakeRandomNumberGenerator([0.9999]);
}
