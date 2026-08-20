import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Container } from '../../composition/createContainer';
import { env } from '../../config/env';
import { SimulationController } from './controllers/SimulationController';
import { errorHandler } from './middlewares/errorHandler';
import { notFoundHandler } from './middlewares/notFoundHandler';
import { requestLogger } from './middlewares/requestLogger';
import { createRouter } from './routes';

/**
 * Builds a fully configured Express application from a dependency
 * container, without starting an HTTP listener. Kept separate from
 * `server.ts` so integration tests can exercise the app in-memory with
 * supertest, with no network port involved.
 */
export function createApp(container: Container): Express {
  const app = express();
  const simulationController = new SimulationController(
    container.simulateGame,
    container.aggregateStrategyStats
  );

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(express.json({ limit: env.MAX_PAYLOAD_SIZE }));
  app.use(requestLogger);

  app.use(createRouter(simulationController));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
