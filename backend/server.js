const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { initDatabase } = require('./database');
const journeyRoutes = require('./routes/journeys');
const executionRoutes = require('./routes/execution');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize database
initDatabase();

// Routes
app.use('/api/journeys', journeyRoutes);
app.use('/api/execution', executionRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Journey Flow API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

