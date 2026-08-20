import { z } from 'zod';

/**
 * Caps how many simulations a single batch request may run. Without a
 * limit, a client could request an arbitrarily large `iterations` value and
 * tie up the server in a synchronous, CPU-bound loop - a simple denial of
 * service vector for an otherwise harmless endpoint. 5,000 iterations at
 * the default board's turn cap (see `DEFAULT_MAX_TURNS`) comfortably
 * finishes within a few seconds.
 */
const MAX_BATCH_ITERATIONS = 5_000;

export const simulationBatchQuerySchema = z.object({
  iterations: z.coerce.number().int().min(1).max(MAX_BATCH_ITERATIONS).default(100),
});

export type SimulationBatchQuery = z.infer<typeof simulationBatchQuerySchema>;
