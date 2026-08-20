import type { Server as HttpServer } from 'node:http';
import { createContainer } from '../../composition/createContainer';
import { env } from '../../config/env';
import logger from '../logging/logger';
import { createApp } from './app';

const SHUTDOWN_SIGNALS = ['SIGINT', 'SIGTERM'] as const;

function registerGracefulShutdown(server: HttpServer): void {
  for (const signal of SHUTDOWN_SIGNALS) {
    process.on(signal, () => {
      logger.info(`${signal} received, shutting down gracefully...`);
      server.close((err) => {
        if (err) {
          logger.error(`Error while shutting down: ${err.message}`);
          process.exitCode = 1;
        }
        process.exit();
      });
    });
  }
}

/** Boots the HTTP server: builds the app and starts listening for requests. */
export function bootstrap(): HttpServer {
  const app = createApp(createContainer());

  const server = app.listen(env.APP_PORT, () => {
    logger.info(`${env.APP_NAME} listening on port ${env.APP_PORT} (${env.NODE_ENV})`);
  });

  registerGracefulShutdown(server);

  return server;
}
