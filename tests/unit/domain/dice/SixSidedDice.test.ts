import { SixSidedDice } from '../../../../src/domain/dice/SixSidedDice';
import { FakeRandomNumberGenerator } from '../../../helpers/FakeRandomNumberGenerator';

describe('SixSidedDice', () => {
  it.each([
    [0, 1],
    [1 / 6, 2],
    [0.5, 4],
    [5 / 6, 6],
    [0.999999, 6],
  ])('maps rng value %p to roll %p', (rngValue, expectedRoll) => {
    const dice = new SixSidedDice(new FakeRandomNumberGenerator([rngValue]));
    expect(dice.roll()).toBe(expectedRoll);
  });

  it('always rolls within [1, 6]', () => {
    const dice = new SixSidedDice(new FakeRandomNumberGenerator([0, 0.1, 0.99, 0.999999]));

    for (let i = 0; i < 4; i++) {
      const roll = dice.roll();
      expect(roll).toBeGreaterThanOrEqual(1);
      expect(roll).toBeLessThanOrEqual(6);
    }
  });
});
