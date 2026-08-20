import { ImpulsivePurchaseStrategy } from '../../../../src/domain/strategies/ImpulsivePurchaseStrategy';

describe('ImpulsivePurchaseStrategy', () => {
  const strategy = new ImpulsivePurchaseStrategy();

  it('has the id "impulsive"', () => {
    expect(strategy.id).toBe('impulsive');
  });

  it('buys any property it can afford', () => {
    const decision = strategy.shouldPurchase({
      player: { id: 'impulsive', balance: 100, position: 0 },
      property: { name: 'Property 1', cost: 100, rent: 20 },
    });

    expect(decision).toBe(true);
  });

  it('refuses to buy a property it cannot afford', () => {
    const decision = strategy.shouldPurchase({
      player: { id: 'impulsive', balance: 99, position: 0 },
      property: { name: 'Property 1', cost: 100, rent: 20 },
    });

    expect(decision).toBe(false);
  });
});
