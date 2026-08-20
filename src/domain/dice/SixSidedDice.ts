import type { RandomNumberGenerator } from '../random/RandomNumberGenerator';
import type { Dice } from './Dice';

/** A standard six-sided die, rolled using an injected source of randomness. */
export class SixSidedDice implements Dice {
  private static readonly SIDES = 6;

  constructor(private readonly rng: RandomNumberGenerator) {}

  roll(): number {
    return Math.floor(this.rng.next() * SixSidedDice.SIDES) + 1;
  }
}
