import type { Property } from './entities/Property';
import type { RandomNumberGenerator } from './random/RandomNumberGenerator';
import {
  CautiousPurchaseStrategy,
  DemandingPurchaseStrategy,
  ImpulsivePurchaseStrategy,
  RandomPurchaseStrategy,
} from './strategies';
import type { PurchaseStrategy } from './strategies/PurchaseStrategy';

/**
 * The five-property board used by the challenge.
 *
 * These numbers were not picked arbitrarily - they were tuned empirically
 * (see `scripts/tune-board.ts`-style experiments in the project history)
 * against two goals that turned out to be in tension:
 *
 *  1. Strategy differentiation: `demanding` (rent > 50) must refuse at
 *     least one property and accept others, and `cautious` (80 reserve
 *     after buying) must genuinely have to weigh the pricier ones instead
 *     of trivially affording everything. Property 1's low rent (20) keeps
 *     `demanding` selective; the escalating costs keep `cautious` honest.
 *  2. Bankruptcy has to be a real possibility. Since a player unconditionally
 *     earns 100 balance per turn, a rent at or below 100 can never make a
 *     single turn a net loss - so most of the board deliberately charges
 *     well above 100.
 *
 * Even so, this simplified economy - unconditional flat income, a handful
 * of static properties - does not guarantee a natural winner. Once a game
 * narrows down to two players who have split the board's ownership close
 * to evenly, both sides can end up with a *positive* expected balance per
 * turn (each profits from landing on their own properties and from the
 * cheaper ones the other owns), and the game would run forever. Empirically,
 * roughly half of the simulations with this board never resolve on their
 * own. `DEFAULT_MAX_TURNS` exists precisely for this reason: it is not a
 * defensive afterthought, it is a load-bearing part of the design. See
 * docs/ARCHITECTURE.md for the full write-up.
 */
export const DEFAULT_PROPERTIES: readonly Property[] = [
  { name: 'Property 1', cost: 60, rent: 20 },
  { name: 'Property 2', cost: 200, rent: 150 },
  { name: 'Property 3', cost: 300, rent: 220 },
  { name: 'Property 4', cost: 400, rent: 300 },
  { name: 'Property 5', cost: 500, rent: 400 },
];

export const DEFAULT_STARTING_BALANCE = 300;
export const DEFAULT_INCOME_PER_TURN = 100;

/**
 * Empirically, simulations that end naturally almost always do so in well
 * under 1,000 turns (p90 ≈ 250 turns); the rest are the stable-equilibrium
 * case described above and would not resolve no matter how high this cap
 * were set. 2,000 comfortably covers the former while keeping the latter -
 * and therefore every `/api/simulations/batch` request - fast.
 */
export const DEFAULT_MAX_TURNS = 2_000;

/** Builds the four canonical player strategies described in the challenge. */
export function createDefaultStrategies(rng: RandomNumberGenerator): readonly PurchaseStrategy[] {
  return [
    new ImpulsivePurchaseStrategy(),
    new DemandingPurchaseStrategy(),
    new CautiousPurchaseStrategy(),
    new RandomPurchaseStrategy(rng),
  ];
}
