import type { Request, Response } from 'express';
import type { AggregateStrategyStatsUseCase } from '../../../application/AggregateStrategyStatsUseCase';
import type { SimulateGameUseCase } from '../../../application/SimulateGameUseCase';
import { simulationBatchQuerySchema } from '../validation/simulationBatchQuerySchema';

export interface SimulationResponseBody {
  readonly winner: string;
  readonly players: readonly string[];
}

/** HTTP adapter for the simulation use cases; contains no game logic itself. */
export class SimulationController {
  constructor(
    private readonly simulateGame: SimulateGameUseCase,
    private readonly aggregateStrategyStats: AggregateStrategyStatsUseCase
  ) {}

  /** POST /api/simulations - runs a single game and returns its outcome. */
  simulate = (_req: Request, res: Response): void => {
    const result = this.simulateGame.execute();

    const body: SimulationResponseBody = {
      winner: result.winner,
      players: result.rankings.map((ranking) => ranking.id),
    };

    res.status(201).json(body);
  };

  /**
   * POST /api/simulations/batch?iterations=N - runs many games and reports
   * each strategy's win rate, answering which strategy performs best.
   */
  simulateBatch = (req: Request, res: Response): void => {
    const { iterations } = simulationBatchQuerySchema.parse(req.query);
    const result = this.aggregateStrategyStats.execute(iterations);
    res.status(200).json(result);
  };
}
