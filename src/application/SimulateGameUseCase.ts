import type { GameConfig, GameEngine, GameResult } from '../domain/GameEngine';

/** Runs a single simulation of the game using a pre-defined configuration. */
export class SimulateGameUseCase {
  constructor(
    private readonly engine: GameEngine,
    private readonly config: GameConfig
  ) {}

  execute(): GameResult {
    return this.engine.simulate(this.config);
  }
}
