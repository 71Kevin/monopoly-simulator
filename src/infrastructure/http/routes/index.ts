import { Router } from 'express';
import type { SimulationController } from '../controllers/SimulationController';
import { healthRouter } from './health.routes';
import { createSimulationRouter } from './simulation.routes';

export function createRouter(simulationController: SimulationController): Router {
  const router = Router();

  router.use(healthRouter);
  router.use('/api', createSimulationRouter(simulationController));

  return router;
}
