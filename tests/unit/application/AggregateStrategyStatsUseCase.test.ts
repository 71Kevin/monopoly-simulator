import { AggregateStrategyStatsUseCase } from '../../../src/application/AggregateStrategyStatsUseCase';
import type { SimulateGameUseCase } from '../../../src/application/SimulateGameUseCase';
import type { GameResult } from '../../../src/domain/GameEngine';

function fakeGameResult(winner: string): GameResult {
  return {
    winner,
    rankings: [{ id: winner, balance: 100 }],
    turnsPlayed: 1,
    endedByTurnLimit: false,
  };
}

describe('AggregateStrategyStatsUseCase', () => {
  it('tallies wins per strategy and computes win rates', () => {
    const winners = ['a', 'a', 'b', 'a', 'c'];
    let call = 0;
    const simulateGame = {
      execute: jest.fn(() => fakeGameResult(winners[call++] as string)),
    } as unknown as SimulateGameUseCase;

    const useCase = new AggregateStrategyStatsUseCase(simulateGame);
    const result = useCase.execute(winners.length);

    expect(result.iterations).toBe(5);
    expect(result.stats).toEqual([
      { id: 'a', wins: 3, winRate: 0.6 },
      { id: 'b', wins: 1, winRate: 0.2 },
      { id: 'c', wins: 1, winRate: 0.2 },
    ]);
  });

  it('runs the simulation exactly `iterations` times', () => {
    const executeMock = jest.fn(() => fakeGameResult('a'));
    const simulateGame = { execute: executeMock } as unknown as SimulateGameUseCase;

    new AggregateStrategyStatsUseCase(simulateGame).execute(42);

    expect(executeMock).toHaveBeenCalledTimes(42);
  });
});
