import type { PlayerSnapshot } from '../entities/Player';
import type { Property } from '../entities/Property';

/** Everything a strategy needs to know to decide whether to buy a property. */
export interface PurchaseDecision {
  readonly player: PlayerSnapshot;
  readonly property: Property;
}

/**
 * Encapsulates a player's buying behavior (the Strategy design pattern).
 * Each player type in the challenge - impulsive, demanding, cautious,
 * random - is a separate implementation of this interface, which keeps the
 * `GameEngine` itself free of `if/else` chains over player types and makes
 * adding a new behavior a matter of adding one class, not editing existing
 * ones (Open/Closed Principle).
 */
export interface PurchaseStrategy {
  /** The player identity this strategy represents, e.g. `"cautious"`. */
  readonly id: string;

  /** Decides whether the player should buy the property they just landed on. */
  shouldPurchase(decision: PurchaseDecision): boolean;
}
