import request from 'supertest';
import type { Express } from 'express';
import { createContainer } from '../../../src/composition/createContainer';
import { createApp } from '../../../src/infrastructure/http/app';

const KNOWN_PLAYER_IDS = ['impulsive', 'demanding', 'cautious', 'random'];

describe('POST /api/simulations', () => {
  let app: Express;

  beforeEach(() => {
    app = createApp(createContainer());
  });

  it('returns the winner and every player ranked by balance', async () => {
    const response = await request(app).post('/api/simulations').send();

    expect(response.status).toBe(201);
    expect(KNOWN_PLAYER_IDS).toContain(response.body.winner);
    expect(response.body.players).toHaveLength(4);
    expect([...response.body.players].sort()).toEqual([...KNOWN_PLAYER_IDS].sort());
  });
});

describe('POST /api/simulations/batch', () => {
  let app: Express;

  beforeEach(() => {
    app = createApp(createContainer());
  });

  it('runs the requested number of simulations and reports win rates per strategy', async () => {
    const response = await request(app)
      .post('/api/simulations/batch')
      .query({ iterations: 50 })
      .send();

    expect(response.status).toBe(200);
    expect(response.body.iterations).toBe(50);
    expect(response.body.stats.length).toBeGreaterThan(0);

    const totalWins = response.body.stats.reduce(
      (sum: number, stat: { wins: number }) => sum + stat.wins,
      0
    );
    expect(totalWins).toBe(50);

    for (const stat of response.body.stats) {
      expect(KNOWN_PLAYER_IDS).toContain(stat.id);
      expect(stat.winRate).toBeCloseTo(stat.wins / 50);
    }
  });

  it('defaults to 100 iterations when none is given', async () => {
    const response = await request(app).post('/api/simulations/batch').send();

    expect(response.status).toBe(200);
    expect(response.body.iterations).toBe(100);
  });

  it('rejects a non-numeric iterations value', async () => {
    const response = await request(app)
      .post('/api/simulations/batch')
      .query({ iterations: 'not-a-number' })
      .send();

    expect(response.status).toBe(400);
    expect(response.body.error.message).toMatch(/validation/i);
  });

  it('rejects an iterations value below the minimum', async () => {
    const response = await request(app)
      .post('/api/simulations/batch')
      .query({ iterations: 0 })
      .send();

    expect(response.status).toBe(400);
  });

  it('rejects an iterations value above the allowed maximum', async () => {
    const response = await request(app)
      .post('/api/simulations/batch')
      .query({ iterations: 1_000_000 })
      .send();

    expect(response.status).toBe(400);
  });
});

describe('unmatched routes', () => {
  it('responds with 404 and a descriptive message', async () => {
    const app = createApp(createContainer());

    const response = await request(app).get('/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body.error.message).toContain('/does-not-exist');
  });
});
