import { RandomPurchaseStrategy } from '../../../../src/domain/strategies/RandomPurchaseStrategy';
import { FakeRandomNumberGenerator } from '../../../helpers/FakeRandomNumberGenerator';

describe('RandomPurchaseStrategy', () => {
  const property = { name: 'Property 1', cost: 100, rent: 25 };
  const player = { id: 'random', balance: 1000, position: 0 };

  it('has the id "random"', () => {
    const strategy = new RandomPurchaseStrategy(new FakeRandomNumberGenerator([0]));
    expect(strategy.id).toBe('random');
  });

  it('buys when the roll is below the 50% threshold', () => {
    const strategy = new RandomPurchaseStrategy(new FakeRandomNumberGenerator([0.49]));
    expect(strategy.shouldPurchase({ player, property })).toBe(true);
  });

  it('refuses when the roll is at or above the 50% threshold', () => {
    const strategy = new RandomPurchaseStrategy(new FakeRandomNumberGenerator([0.5]));
    expect(strategy.shouldPurchase({ player, property })).toBe(false);
  });

  it('never buys a property it cannot afford, regardless of the roll', () => {
    const strategy = new RandomPurchaseStrategy(new FakeRandomNumberGenerator([0]));
    const brokePlayer = { ...player, balance: 10 };

    expect(strategy.shouldPurchase({ player: brokePlayer, property })).toBe(false);
  });
});
