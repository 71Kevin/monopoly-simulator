import type { RandomNumberGenerator } from '../random/RandomNumberGenerator';
import type { PurchaseDecision, PurchaseStrategy } from './PurchaseStrategy';

/** Buys a property it can afford with a 50% chance. */
export class RandomPurchaseStrategy implements PurchaseStrategy {
  private static readonly PURCHASE_PROBABILITY = 0.5;

  readonly id = 'random';

  constructor(private readonly rng: RandomNumberGenerator) {}

  shouldPurchase({ player, property }: PurchaseDecision): boolean {
    if (player.balance < property.cost) {
      return false;
    }

    return this.rng.next() < RandomPurchaseStrategy.PURCHASE_PROBABILITY;
  }
}
