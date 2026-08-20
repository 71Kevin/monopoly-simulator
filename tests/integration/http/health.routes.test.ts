import request from 'supertest';
import { createContainer } from '../../../src/composition/createContainer';
import { createApp } from '../../../src/infrastructure/http/app';

describe('GET /health', () => {
  it('reports that the service is up', async () => {
    const app = createApp(createContainer());

    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });
});
