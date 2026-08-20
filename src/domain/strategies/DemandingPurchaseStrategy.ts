import type { PurchaseDecision, PurchaseStrategy } from './PurchaseStrategy';

/** Only buys a property if its rent is worth demanding: above 50. */
export class DemandingPurchaseStrategy implements PurchaseStrategy {
  private static readonly MINIMUM_RENT = 50;

  readonly id = 'demanding';

  shouldPurchase({ player, property }: PurchaseDecision): boolean {
    return (
      property.rent > DemandingPurchaseStrategy.MINIMUM_RENT && player.balance >= property.cost
    );
  }
}
