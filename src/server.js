const express = require('express');

const app = express();

// GET /version endpoint
// Exposes only non-sensitive metadata derived from environment variables.
app.get('/version', (req, res) => {
  const version = process.env.APP_VERSION;
  const commit = process.env.APP_COMMIT || null;
  const buildTime = process.env.APP_BUILD_TIME || null;

  if (!version) {
    // Do not leak configuration details; return a generic error.
    return res.status(500).json({ error: 'Version information is not available' });
  }

  res.json({
    version,
    commit,
    buildTime,
  });
});

// Only start the HTTP listener when this file is executed directly.
if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on port ${port}`);
  });
}

module.exports = app;
