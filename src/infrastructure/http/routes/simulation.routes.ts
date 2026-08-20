import { Router } from 'express';
import type { SimulationController } from '../controllers/SimulationController';

export function createSimulationRouter(controller: SimulationController): Router {
  const router = Router();

  router.post('/simulations', controller.simulate);
  router.post('/simulations/batch', controller.simulateBatch);

  return router;
}
