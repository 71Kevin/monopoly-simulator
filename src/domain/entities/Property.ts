import type { PlayerId } from './Player';

/**
 * A property on the board, as defined by the game's configuration.
 * Immutable: the same `Property` definitions are reused across every
 * simulation, only ownership (tracked separately, see `PropertyState`)
 * changes at runtime.
 */
export interface Property {
  readonly name: string;
  readonly cost: number;
  readonly rent: number;
}

/** The mutable, per-simulation ownership state of a `Property`. */
export interface PropertyState extends Property {
  owner: PlayerId | null;
}
