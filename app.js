const express = require('express');

const app = express();

app.get('/', (req, res) => {
  res.send('Hello from nodejs-demo-app! Deployed via GitHub Actions CI/CD 🚀');
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

module.exports = app;
