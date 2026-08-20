import type { RandomNumberGenerator } from './random/RandomNumberGenerator';

/**
 * Returns a new array containing the same items in a random order,
 * determined by the given random number generator. Implements the
 * Fisher-Yates (Knuth) shuffle, which runs in O(n) time and produces a
 * uniform permutation. The input array is never mutated.
 */
export function shuffle<T>(items: readonly T[], rng: RandomNumberGenerator): T[] {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j] as T, shuffled[i] as T];
  }

  return shuffled;
}
