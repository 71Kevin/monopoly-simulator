import type { Dice } from '../../src/domain/dice/Dice';

/** Deterministic `Dice` test double: replays a scripted sequence of rolls. */
export class FixedDice implements Dice {
  private callCount = 0;

  constructor(private readonly rolls: readonly number[]) {
    if (rolls.length === 0) {
      throw new Error('FixedDice requires at least one roll.');
    }
  }

  roll(): number {
    const roll = this.rolls[this.callCount % this.rolls.length] as number;
    this.callCount++;
    return roll;
  }
}
