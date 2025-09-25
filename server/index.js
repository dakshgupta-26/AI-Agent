const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
require('dotenv').config();

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/study-plans', require('./routes/studyPlans'));
app.use('/api/revision', require('./routes/revision'));
app.use('/api/schedule-generator', require('./routes/scheduleGenerator'));
app.use('/api/ai', require('./routes/ai'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'Smart Study Assistant API is running!',
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

// Test endpoint for schedule generator
app.get('/api/schedule-generator/test', (req, res) => {
  res.json({ 
    message: 'Schedule generator endpoint is working!',
    availableSubjects: ['DSA', 'JavaScript', 'React', 'Python']
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

