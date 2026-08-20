import { CautiousPurchaseStrategy } from '../../../../src/domain/strategies/CautiousPurchaseStrategy';

describe('CautiousPurchaseStrategy', () => {
  const strategy = new CautiousPurchaseStrategy();

  it('has the id "cautious"', () => {
    expect(strategy.id).toBe('cautious');
  });

  it('buys when at least 80 balance remains after the purchase', () => {
    const decision = strategy.shouldPurchase({
      player: { id: 'cautious', balance: 180, position: 0 },
      property: { name: 'Property 1', cost: 100, rent: 25 },
    });

    expect(decision).toBe(true);
  });

  it('refuses when exactly 79 balance would remain after the purchase', () => {
    const decision = strategy.shouldPurchase({
      player: { id: 'cautious', balance: 179, position: 0 },
      property: { name: 'Property 1', cost: 100, rent: 25 },
    });

    expect(decision).toBe(false);
  });

  it('refuses a property it cannot even afford', () => {
    const decision = strategy.shouldPurchase({
      player: { id: 'cautious', balance: 50, position: 0 },
      property: { name: 'Property 1', cost: 100, rent: 25 },
    });

    expect(decision).toBe(false);
  });
});
