import { z } from 'zod';

const envSchema = z.object({
  APP_NAME: z.string().min(1).default('monopoly-simulator'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_PORT: z.coerce.number().int().positive().default(8080),
  MAX_PAYLOAD_SIZE: z.coerce.number().int().positive().default(1024),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'debug']).default('info'),
});

/**
 * Validated, strongly-typed application configuration, parsed once from
 * `process.env` at startup. Failing fast here - instead of discovering a
 * missing or malformed variable deep inside a request handler - is
 * deliberate: a misconfigured deployment should refuse to boot.
 */
function loadEnv() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }

  return result.data;
}

export const env = loadEnv();
