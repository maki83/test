const http = require('http');
const app = require('../src/server');

function request(path) {
  return new Promise((resolve, reject) => {
    const server = app.listen(0, () => {
      const { port } = server.address();
      const options = {
        hostname: '127.0.0.1',
        port,
        path,
        method: 'GET',
        headers: {
          Accept: 'application/json'
        }
      };

      const req = http.request(options, res => {
        let data = '';
        res.on('data', chunk => {
          data += chunk;
        });
        res.on('end', () => {
          server.close();
          resolve({ statusCode: res.statusCode, body: data });
        });
      });

      req.on('error', err => {
        server.close();
        reject(err);
      });

      req.end();
    });
  });
}

(async () => {
  try {
    const res = await request('/health');
    if (res.statusCode !== 200) {
      console.error(`Expected status 200, got ${res.statusCode}`);
      process.exit(1);
    }

    let json;
    try {
      json = JSON.parse(res.body);
    } catch (e) {
      console.error('Response is not valid JSON');
      process.exit(1);
    }

    if (!json || json.status !== 'ok') {
      console.error("Expected body { status: 'ok' }, got:", json);
      process.exit(1);
    }

    process.exit(0);
  } catch (err) {
    console.error('Test failed with error:', err);
    process.exit(1);
  }
})();
