// MINIMAL SERVER FOR TESTING - Use this if main server.js fails
// This is a stripped-down version that should always work

const express = require('express');
const app = express();

// Basic middleware
app.use(express.json());

// Health check - should always work
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Minimal server is running',
        timestamp: new Date().toISOString()
    });
});

// Test endpoint
app.get('/api/test', (req, res) => {
    res.json({
        success: true,
        message: 'Server is responding',
        env: process.env.NODE_ENV || 'not set',
        port: process.env.PORT || 'not set'
    });
});

// CRITICAL: Export app for Passenger
// Passenger requires this exact export
module.exports = app;

// DO NOT call app.listen() - Passenger handles this


