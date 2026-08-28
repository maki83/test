const express = require('express');

const app = express();

app.get('/version', (req, res) => {
  res.json({ version: '1.0.0' });
});

const port = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(port, () => {
    // Server started
  });
}

module.exports = app;
