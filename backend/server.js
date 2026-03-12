const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const journalRoutes = require('./routes/journal');

const app = express();
const PORT = process.env.PORT || 5005;

// Global Request Logger - VERY TOP
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// Middleware
app.use(cors({ origin: '*' })); // Be explicit for debugging
app.use(helmet({ contentSecurityPolicy: false })); // Disable CSP momentarily for debugging
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.send('Backend is alive');
});

// Rate Limiting (Bonus)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api/', limiter);

// Routes
app.use('/api/journal', journalRoutes);

// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/arvyax_journal')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
