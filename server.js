const http = require('http');

const PORT = process.env.PORT || 3000;

const requestListener = (req, res) => {
  if (req.method === 'GET' && req.url === '/ping') {
    const body = JSON.stringify({ pong: true });
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body)
    });
    res.end(body);
    return;
  }

  const body = JSON.stringify({ error: 'Not found' });
  res.writeHead(404, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
};

const server = http.createServer(requestListener);

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
  });
}

module.exports = server;
