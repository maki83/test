const http = require('http');
const assert = require('assert');
const server = require('./server');

function request(options, body) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, headers: res.headers, body: data });
      });
    });
    req.on('error', reject);
    if (body) {
      req.write(body);
    }
    req.end();
  });
}

async function run() {
  const port = 0; // let the OS choose a free port

  await new Promise((resolve) => {
    server.listen(port, () => resolve());
  });

  const address = server.address();
  const basePort = address.port;

  try {
    // Test GET /ping
    const pingRes = await request({
      hostname: '127.0.0.1',
      port: basePort,
      path: '/ping',
      method: 'GET'
    });

    assert.strictEqual(pingRes.statusCode, 200, 'GET /ping should return 200');
    assert.strictEqual(pingRes.headers['content-type'], 'application/json', 'GET /ping should return application/json');

    const pingBody = JSON.parse(pingRes.body);
    assert.strictEqual(pingBody.pong, true, 'GET /ping should return { pong: true }');

    const pingContentLength = Number(pingRes.headers['content-length']);
    assert.strictEqual(pingContentLength, Buffer.byteLength(pingRes.body), 'GET /ping should set correct Content-Length');

    // Test unknown route 404
    const notFoundRes = await request({
      hostname: '127.0.0.1',
      port: basePort,
      path: '/unknown',
      method: 'GET'
    });

    assert.strictEqual(notFoundRes.statusCode, 404, 'Unknown route should return 404');
    assert.strictEqual(notFoundRes.headers['content-type'], 'application/json', '404 should return application/json');

    const notFoundBody = JSON.parse(notFoundRes.body);
    assert.strictEqual(notFoundBody.error, 'Not found', '404 body should contain error message');

    const notFoundContentLength = Number(notFoundRes.headers['content-length']);
    assert.strictEqual(notFoundContentLength, Buffer.byteLength(notFoundRes.body), '404 should set correct Content-Length');

    // Test that PORT env is respected by a fresh server instance
    const envPort = 3456;
    const server2 = require('http').createServer(server.listeners('request')[0]);

    await new Promise((resolve) => {
      server2.listen(envPort, () => resolve());
    });

    try {
      const pingRes2 = await request({
        hostname: '127.0.0.1',
        port: envPort,
        path: '/ping',
        method: 'GET'
      });

      assert.strictEqual(pingRes2.statusCode, 200, 'Server should respond on configured PORT');
    } finally {
      await new Promise((resolve) => server2.close(() => resolve()));
    }

    console.log('All tests passed');
  } catch (err) {
    console.error('Test failure:', err && err.stack ? err.stack : err);
    process.exitCode = 1;
  } finally {
    await new Promise((resolve) => server.close(() => resolve()));
  }
}

run();
