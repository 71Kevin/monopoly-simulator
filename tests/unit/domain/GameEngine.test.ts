import { GameEngine, type GameConfig } from '../../../src/domain/GameEngine';
import {
  createDefaultStrategies,
  DEFAULT_INCOME_PER_TURN,
  DEFAULT_MAX_TURNS,
  DEFAULT_PROPERTIES,
  DEFAULT_STARTING_BALANCE,
} from '../../../src/domain/gameDefaults';
import { MathRandomNumberGenerator } from '../../../src/domain/random/MathRandomNumberGenerator';
import { SixSidedDice } from '../../../src/domain/dice/SixSidedDice';
import { orderPreservingRng } from '../../helpers/FakeRandomNumberGenerator';
import { FixedDice } from '../../helpers/FixedDice';
import { StubPurchaseStrategy } from '../../helpers/StubPurchaseStrategy';

describe('GameEngine', () => {
  it('ends naturally once only one player has a positive balance', () => {
    // A single one-property board: any roll lands on it, since position % 1 === 0.
    const config: GameConfig = {
      players: [new StubPurchaseStrategy('owner', true), new StubPurchaseStrategy('victim', false)],
      properties: [{ name: 'X', cost: 50, rent: 1000 }],
      startingBalance: 300,
      incomePerTurn: 100,
      maxTurns: 1000,
    };
    const engine = new GameEngine(new FixedDice([1]), orderPreservingRng());

    const result = engine.simulate(config);

    // Turn 1 (owner): buys X for 50, then earns 100 -> 350.
    // Turn 2 (victim): pays 1000 rent to owner, then earns 100 -> -600 (eliminated).
    //                  owner receives the rent -> 350 + 1000 = 1350.
    // Only "owner" is left with a positive balance: the game stops there.
    expect(result.winner).toBe('owner');
    expect(result.rankings).toEqual([
      { id: 'owner', balance: 1350 },
      { id: 'victim', balance: -600 },
    ]);
    expect(result.turnsPlayed).toBe(2);
    expect(result.endedByTurnLimit).toBe(false);
  });

  it("forfeits a bankrupt player's properties so they become purchasable again", () => {
    const properties = [
      { name: 'Cheap', cost: 80, rent: 20 },
      { name: 'Expensive', cost: 60, rent: 500 },
    ];
    const config: GameConfig = {
      players: [
        new StubPurchaseStrategy('a', true),
        new StubPurchaseStrategy('b', true),
        new StubPurchaseStrategy('c', true),
      ],
      properties,
      startingBalance: 300,
      incomePerTurn: 100,
      maxTurns: 6,
    };
    // Rolls, one per turn, for turns 1-6 (order is guaranteed a, b, c, a, b, c):
    //  1 (a): 2 -> lands on "Cheap" (index 0), buys it.               a: 300-80+100=320
    //  2 (b): 1 -> lands on "Expensive" (index 1), buys it.           b: 300-60+100=340
    //  3 (c): 2 -> lands on "Cheap" (owned by a), pays rent 20.       c: 300-20+100=380, a: 320+20=340
    //  4 (a): 1 -> lands on "Expensive" (owned by b), pays rent 500.  a: 340-500+100=-60 -> eliminated, forfeits "Cheap"
    //                                                                 b: 340+500=840
    //  5 (b): 2 -> lands on "Expensive" again (still owns it).       b: 840+100=940
    //  6 (c): 2 -> lands on "Cheap", now unowned again, buys it.     c: 380-80+100=400
    const dice = new FixedDice([2, 1, 2, 1, 2, 2]);
    const engine = new GameEngine(dice, orderPreservingRng());

    const result = engine.simulate(config);

    expect(result.endedByTurnLimit).toBe(true);
    expect(result.turnsPlayed).toBe(6);
    expect(result.rankings).toEqual([
      { id: 'b', balance: 940 },
      { id: 'c', balance: 400 },
      { id: 'a', balance: -60 },
    ]);
  });

  it('runs until the turn limit when no player ever goes bankrupt', () => {
    const config: GameConfig = {
      players: [
        new StubPurchaseStrategy('buyer', true),
        new StubPurchaseStrategy('skipper', false),
      ],
      properties: [{ name: 'Alpha', cost: 100, rent: 20 }],
      startingBalance: 300,
      incomePerTurn: 100,
      maxTurns: 4,
    };
    const engine = new GameEngine(new FixedDice([3]), orderPreservingRng());

    const result = engine.simulate(config);

    // buyer buys Alpha on turn 1 and simply collects rent from skipper
    // afterwards; the 20 rent never outweighs the 100 turn income, so
    // neither player can ever go bankrupt and the safety cap kicks in.
    expect(result.endedByTurnLimit).toBe(true);
    expect(result.turnsPlayed).toBe(4);
    expect(result.rankings).toEqual([
      { id: 'skipper', balance: 460 },
      { id: 'buyer', balance: 440 },
    ]);
    expect(result.winner).toBe('skipper');
  });

  it('produces a complete, valid result using the real default configuration', () => {
    const rng = new MathRandomNumberGenerator();
    const engine = new GameEngine(new SixSidedDice(rng), rng);
    const config: GameConfig = {
      players: createDefaultStrategies(rng),
      properties: DEFAULT_PROPERTIES,
      startingBalance: DEFAULT_STARTING_BALANCE,
      incomePerTurn: DEFAULT_INCOME_PER_TURN,
      maxTurns: DEFAULT_MAX_TURNS,
    };
    const expectedIds = config.players.map((strategy) => strategy.id).sort();

    for (let i = 0; i < 50; i++) {
      const result = engine.simulate(config);

      expect(result.rankings.map((ranking) => ranking.id).sort()).toEqual(expectedIds);
      expect(expectedIds).toContain(result.winner);
      expect(result.turnsPlayed).toBeGreaterThan(0);
      expect(result.turnsPlayed).toBeLessThanOrEqual(config.maxTurns);
    }
  });
});
