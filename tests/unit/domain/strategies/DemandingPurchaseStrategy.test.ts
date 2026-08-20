import { DemandingPurchaseStrategy } from '../../../../src/domain/strategies/DemandingPurchaseStrategy';

describe('DemandingPurchaseStrategy', () => {
  const strategy = new DemandingPurchaseStrategy();

  it('has the id "demanding"', () => {
    expect(strategy.id).toBe('demanding');
  });

  it('buys a property whose rent is above 50, if affordable', () => {
    const decision = strategy.shouldPurchase({
      player: { id: 'demanding', balance: 1000, position: 0 },
      property: { name: 'Property 5', cost: 600, rent: 51 },
    });

    expect(decision).toBe(true);
  });

  it('refuses a property whose rent is exactly 50', () => {
    const decision = strategy.shouldPurchase({
      player: { id: 'demanding', balance: 1000, position: 0 },
      property: { name: 'Property 2', cost: 200, rent: 50 },
    });

    expect(decision).toBe(false);
  });

  it('refuses a property whose rent is below 50', () => {
    const decision = strategy.shouldPurchase({
      player: { id: 'demanding', balance: 1000, position: 0 },
      property: { name: 'Property 1', cost: 100, rent: 25 },
    });

    expect(decision).toBe(false);
  });

  it('refuses a high-rent property it cannot afford', () => {
    const decision = strategy.shouldPurchase({
      player: { id: 'demanding', balance: 50, position: 0 },
      property: { name: 'Property 5', cost: 600, rent: 150 },
    });

    expect(decision).toBe(false);
  });
});
