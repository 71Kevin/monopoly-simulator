import type { PurchaseStrategy } from '../../src/domain/strategies/PurchaseStrategy';

/** A `PurchaseStrategy` whose decision is fixed, for engine-level tests. */
export class StubPurchaseStrategy implements PurchaseStrategy {
  constructor(
    readonly id: string,
    private readonly decision: boolean
  ) {}

  shouldPurchase(): boolean {
    return this.decision;
  }
}
