import type { Dice } from './dice/Dice';
import type { PlayerId } from './entities/Player';
import type { Property, PropertyState } from './entities/Property';
import { shuffle } from './shuffle';
import type { PurchaseStrategy } from './strategies/PurchaseStrategy';
import type { RandomNumberGenerator } from './random/RandomNumberGenerator';

/** Immutable blueprint describing how a single simulation should be set up. */
export interface GameConfig {
  /** One purchase strategy per player; each strategy's `id` is that player's name. */
  readonly players: readonly PurchaseStrategy[];
  /** The board, in traversal order. */
  readonly properties: readonly Property[];
  /** Balance every player starts the game with. */
  readonly startingBalance: number;
  /** Balance a player earns automatically at the end of every turn they take. */
  readonly incomePerTurn: number;
  /**
   * Safety cap on the number of turns a single simulation may run for.
   * Guards against an unbounded loop in a pathological configuration
   * (e.g. income and rents that balance out indefinitely); the engine
   * always terminates, and reports whether this cap was the reason.
   */
  readonly maxTurns: number;
}

/** A single player's final standing at the end of a simulation. */
export interface PlayerRanking {
  readonly id: PlayerId;
  readonly balance: number;
}

/** The outcome of one simulated game. */
export interface GameResult {
  readonly winner: PlayerId;
  /** All players, ranked from the highest to the lowest final balance. */
  readonly rankings: readonly PlayerRanking[];
  readonly turnsPlayed: number;
  /** True if the simulation ended because `maxTurns` was reached rather than a natural win. */
  readonly endedByTurnLimit: boolean;
}

interface MutablePlayerState {
  readonly id: PlayerId;
  balance: number;
  position: number;
}

/**
 * Runs one simulation of the simplified Monopoly game described in the
 * challenge: players take turns rolling a die, moving around a small board
 * of properties, buying or paying rent according to their strategy, and
 * collecting a fixed income every turn - until only one player has a
 * positive balance left.
 *
 * The engine is stateless between calls: `simulate()` clones the board and
 * creates fresh player state on every invocation, so the same engine
 * instance can safely run many independent simulations (see
 * `AggregateStrategyStatsUseCase`).
 */
export class GameEngine {
  constructor(
    private readonly dice: Dice,
    private readonly rng: RandomNumberGenerator
  ) {}

  simulate(config: GameConfig): GameResult {
    const board = this.createBoard(config.properties);
    const strategiesById = new Map(config.players.map((strategy) => [strategy.id, strategy]));
    const players = new Map<PlayerId, MutablePlayerState>(
      config.players.map((strategy) => [
        strategy.id,
        { id: strategy.id, balance: config.startingBalance, position: 0 },
      ])
    );

    let turnOrder = shuffle(
      config.players.map((strategy) => strategy.id),
      this.rng
    );
    let turnsPlayed = 0;
    let endedByTurnLimit = false;

    while (this.countPlayersWithPositiveBalance(players) > 1) {
      if (turnsPlayed >= config.maxTurns) {
        endedByTurnLimit = true;
        break;
      }

      const currentPlayerId = turnOrder[0] as PlayerId;
      turnOrder = [...turnOrder.slice(1), currentPlayerId];
      const player = players.get(currentPlayerId) as MutablePlayerState;
      const strategy = strategiesById.get(currentPlayerId) as PurchaseStrategy;

      this.playTurn(player, strategy, board, players, config);
      turnsPlayed++;

      if (player.balance < 0) {
        this.eliminate(currentPlayerId, board);
        turnOrder = turnOrder.filter((id) => id !== currentPlayerId);
      }
    }

    return {
      winner: this.determineWinner(players),
      rankings: this.rank(players),
      turnsPlayed,
      endedByTurnLimit,
    };
  }

  private playTurn(
    player: MutablePlayerState,
    strategy: PurchaseStrategy,
    board: PropertyState[],
    players: Map<PlayerId, MutablePlayerState>,
    config: GameConfig
  ): void {
    const roll = this.dice.roll();
    player.position = (player.position + roll) % board.length;
    const property = board[player.position] as PropertyState;

    if (property.owner === null) {
      this.resolvePurchase(player, strategy, property);
    } else if (property.owner !== player.id) {
      this.resolveRent(player, property, players);
    }

    player.balance += config.incomePerTurn;
  }

  private resolvePurchase(
    player: MutablePlayerState,
    strategy: PurchaseStrategy,
    property: PropertyState
  ): void {
    const wantsToBuy = strategy.shouldPurchase({
      player: { id: player.id, balance: player.balance, position: player.position },
      property,
    });

    if (wantsToBuy && player.balance >= property.cost) {
      player.balance -= property.cost;
      property.owner = player.id;
    }
  }

  private resolveRent(
    tenant: MutablePlayerState,
    property: PropertyState,
    players: Map<PlayerId, MutablePlayerState>
  ): void {
    const landlord = players.get(property.owner as PlayerId);
    tenant.balance -= property.rent;
    if (landlord) {
      landlord.balance += property.rent;
    }
  }

  /** A bankrupt player forfeits every property they own back to the bank. */
  private eliminate(playerId: PlayerId, board: PropertyState[]): void {
    for (const property of board) {
      if (property.owner === playerId) {
        property.owner = null;
      }
    }
  }

  private countPlayersWithPositiveBalance(players: Map<PlayerId, MutablePlayerState>): number {
    let count = 0;
    for (const player of players.values()) {
      if (player.balance > 0) {
        count++;
      }
    }
    return count;
  }

  private determineWinner(players: Map<PlayerId, MutablePlayerState>): PlayerId {
    const ranked = this.rank(players);
    const firstRanked = ranked[0];
    if (!firstRanked) {
      throw new Error('Cannot determine a winner: the game has no players.');
    }
    return firstRanked.id;
  }

  private rank(players: Map<PlayerId, MutablePlayerState>): PlayerRanking[] {
    return [...players.values()]
      .map(({ id, balance }) => ({ id, balance }))
      .sort((a, b) => b.balance - a.balance);
  }

  private createBoard(properties: readonly Property[]): PropertyState[] {
    return properties.map((property) => ({ ...property, owner: null }));
  }
}
