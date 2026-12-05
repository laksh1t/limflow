const request = require('supertest');
const app = require('../../src/app');

describe('Health check', () => {
  it('GET /api/health returns 200 with success true and status OK', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('OK');
  });
});

describe('Unknown routes', () => {
  it('GET /api/does-not-exist returns 404 with success false and an error message', async () => {
    const response = await request(app).get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(typeof response.body.error).toBe('string');
    expect(response.body.error.length).toBeGreaterThan(0);
  });
});
