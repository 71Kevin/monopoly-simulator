import type { PurchaseDecision, PurchaseStrategy } from './PurchaseStrategy';

/** Only buys a property if at least 80 balance remains as a reserve afterwards. */
export class CautiousPurchaseStrategy implements PurchaseStrategy {
  private static readonly MINIMUM_RESERVE = 80;

  readonly id = 'cautious';

  shouldPurchase({ player, property }: PurchaseDecision): boolean {
    return player.balance - property.cost >= CautiousPurchaseStrategy.MINIMUM_RESERVE;
  }
}
