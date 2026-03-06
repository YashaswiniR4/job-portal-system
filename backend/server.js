const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: [
    "https://imaginative-snickerdoodle-e7910e.netlify.app",
    "http://localhost:5500",
    "http://127.0.0.1:5500"
  ],
  methods: ["GET","POST","PUT","DELETE"],
  allowedHeaders: ["Content-Type","Authorization"]
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/auth', authRoutes);
app.use('/jobs', jobRoutes);
app.use('/applications', applicationRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    message: '💼 Job Portal System API is running',
    version: '1.0.0',
    endpoints: {
      auth: '/auth/register, /auth/login',
      jobs: '/jobs/approved, /jobs/create, /jobs/my-jobs, /jobs/approve/:id',
      applications: '/applications/apply/:jobId, /applications/my-applications'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════╗
║     🚀 Job Portal System Backend     ║
║     Server running on port ${PORT}      ║
╚══════════════════════════════════════╝
  `);
  console.log('📧 API running on port ' + PORT);
});

module.exports = app;
