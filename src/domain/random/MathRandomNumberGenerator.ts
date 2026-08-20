import type { RandomNumberGenerator } from './RandomNumberGenerator';

/** Default `RandomNumberGenerator` backed by the built-in `Math.random()`. */
export class MathRandomNumberGenerator implements RandomNumberGenerator {
  next(): number {
    return Math.random();
  }
}
