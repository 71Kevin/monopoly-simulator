/**
 * Abstraction over a source of randomness.
 *
 * Every part of the domain that needs randomness (dice rolls, turn order
 * shuffling, probabilistic purchase decisions) depends on this port instead
 * of calling `Math.random()` directly. That keeps the simulation
 * deterministic and unit-testable: tests can inject a fake generator that
 * returns fixed sequences of values instead of relying on real randomness.
 */
export interface RandomNumberGenerator {
  /** Returns a floating-point number in the range [0, 1), like `Math.random()`. */
  next(): number;
}
