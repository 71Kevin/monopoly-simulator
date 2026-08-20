/**
 * Unique identifier of a player within a simulation. In this game, each
 * player is defined by exactly one behavior, so the strategy's name
 * doubles as the player's identity (matching the challenge's example
 * response, e.g. `"cautious"`, `"impulsive"`).
 */
export type PlayerId = string;

/** A read-only snapshot of a player's state, as seen by a purchase strategy. */
export interface PlayerSnapshot {
  readonly id: PlayerId;
  readonly balance: number;
  readonly position: number;
}

/** The mutable, per-simulation state of a player. */
export interface PlayerState {
  readonly id: PlayerId;
  balance: number;
  position: number;
}
