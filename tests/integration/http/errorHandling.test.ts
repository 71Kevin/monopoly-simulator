import request from 'supertest';
import type { Container } from '../../../src/composition/createContainer';
import { createContainer } from '../../../src/composition/createContainer';
import { createApp } from '../../../src/infrastructure/http/app';

describe('unexpected errors', () => {
  it('are hidden behind a generic 500 response instead of leaking internal details', async () => {
    const baseContainer = createContainer();
    const brokenContainer: Container = {
      ...baseContainer,
      simulateGame: {
        execute: () => {
          throw new Error('some internal database connection string leaked here');
        },
      } as unknown as Container['simulateGame'],
    };
    const app = createApp(brokenContainer);

    const response = await request(app).post('/api/simulations').send();

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: { message: 'Internal server error.' } });
    expect(JSON.stringify(response.body)).not.toContain('database connection string');
  });
});
