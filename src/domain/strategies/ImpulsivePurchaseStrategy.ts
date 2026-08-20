import type { PurchaseDecision, PurchaseStrategy } from './PurchaseStrategy';

/** Buys every property it lands on, as long as it can afford it. */
export class ImpulsivePurchaseStrategy implements PurchaseStrategy {
  readonly id = 'impulsive';

  shouldPurchase({ player, property }: PurchaseDecision): boolean {
    return player.balance >= property.cost;
  }
}
