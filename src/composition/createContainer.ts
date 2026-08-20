import { AggregateStrategyStatsUseCase } from '../application/AggregateStrategyStatsUseCase';
import { SimulateGameUseCase } from '../application/SimulateGameUseCase';
import { SixSidedDice } from '../domain/dice/SixSidedDice';
import { GameEngine } from '../domain/GameEngine';
import {
  createDefaultStrategies,
  DEFAULT_INCOME_PER_TURN,
  DEFAULT_MAX_TURNS,
  DEFAULT_PROPERTIES,
  DEFAULT_STARTING_BALANCE,
} from '../domain/gameDefaults';
import { MathRandomNumberGenerator } from '../domain/random/MathRandomNumberGenerator';

export interface Container {
  readonly simulateGame: SimulateGameUseCase;
  readonly aggregateStrategyStats: AggregateStrategyStatsUseCase;
}

/**
 * Composition root: wires together the domain (engine, strategies, board)
 * and application (use cases) layers using the game's default, real-world
 * randomness. Kept separate from the HTTP layer so the same container could
 * back a CLI, a test harness, or any other delivery mechanism.
 */
export function createContainer(): Container {
  const rng = new MathRandomNumberGenerator();
  const dice = new SixSidedDice(rng);
  const engine = new GameEngine(dice, rng);

  const simulateGame = new SimulateGameUseCase(engine, {
    players: createDefaultStrategies(rng),
    properties: DEFAULT_PROPERTIES,
    startingBalance: DEFAULT_STARTING_BALANCE,
    incomePerTurn: DEFAULT_INCOME_PER_TURN,
    maxTurns: DEFAULT_MAX_TURNS,
  });

  return {
    simulateGame,
    aggregateStrategyStats: new AggregateStrategyStatsUseCase(simulateGame),
  };
}
