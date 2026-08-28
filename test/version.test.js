const request = require('supertest');
const app = require('../src/server');

describe('GET /version', () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  afterAll(() => {
    process.env = ORIGINAL_ENV;
  });

  it('returns version metadata when APP_VERSION is set', async () => {
    process.env.APP_VERSION = '1.2.3';
    process.env.APP_COMMIT = 'abc1234';
    process.env.APP_BUILD_TIME = '2024-01-01T00:00:00.000Z';

    const res = await request(app).get('/version');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      version: '1.2.3',
      commit: 'abc1234',
      buildTime: '2024-01-01T00:00:00.000Z',
    });
  });

  it('returns 500 when APP_VERSION is missing without leaking details', async () => {
    delete process.env.APP_VERSION;
    delete process.env.APP_COMMIT;
    delete process.env.APP_BUILD_TIME;

    const res = await request(app).get('/version');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Version information is not available' });
    // Ensure no sensitive fields are accidentally exposed
    expect(Object.keys(res.body)).toEqual(['error']);
  });
});
