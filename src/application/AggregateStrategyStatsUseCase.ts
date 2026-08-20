import type { SimulateGameUseCase } from './SimulateGameUseCase';

export interface StrategyStats {
  readonly id: string;
  readonly wins: number;
  readonly winRate: number;
}

export interface AggregateStrategyStatsResult {
  readonly iterations: number;
  /** Win counts and win rate per player/strategy, ranked from best to worst. */
  readonly stats: readonly StrategyStats[];
}

/**
 * Runs the same game many times and tallies how often each strategy wins.
 * This directly answers the challenge's actual goal - "run a simulation to
 * determine the best strategy for the game" - since a single game's outcome
 * is too noisy (it hinges on dice rolls and, for the random strategy, coin
 * flips) to draw any conclusion from.
 */
export class AggregateStrategyStatsUseCase {
  constructor(private readonly simulateGame: SimulateGameUseCase) {}

  execute(iterations: number): AggregateStrategyStatsResult {
    const wins = new Map<string, number>();

    for (let i = 0; i < iterations; i++) {
      const { winner } = this.simulateGame.execute();
      wins.set(winner, (wins.get(winner) ?? 0) + 1);
    }

    const stats = [...wins.entries()]
      .map(([id, winCount]) => ({ id, wins: winCount, winRate: winCount / iterations }))
      .sort((a, b) => b.wins - a.wins);

    return { iterations, stats };
  }
}
