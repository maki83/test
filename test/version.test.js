const request = require('supertest');
const app = require('../src/server');

describe('GET /version', () => {
  it('returns JSON with version 1.0.0', async () => {
    const res = await request(app).get('/version');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body).toEqual({ version: '1.0.0' });
  });
});
