const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const scanRoutes = require('./routes/scanRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json({ limit: '12kb' }));
app.use(cors());
app.use(helmet());
app.use('/api/scans', scanRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use(express.static(path.join(__dirname, '../../frontend')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/pages/index.html'));
});

app.get('/history', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/pages/history.html'));
});

app.get('/report', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/pages/report.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/pages/dashboard.html'));
});

app.get('/compare', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/pages/compare.html'));
});

app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Route not found.' });
});

app.use(errorHandler);

module.exports = app;
