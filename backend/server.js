const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const { testConnection } = require('./config/database');

// Load environment variables
dotenv.config();


// Import routes
const authRoutes = require('./routes/auth.routes');
const masterRoutes = require('./routes/master.routes');
const productionRoutes = require('./routes/production.routes');
const approvalRoutes = require('./routes/approval.routes');
const reportRoutes = require('./routes/report.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const uploadRoutes = require('./routes/upload.routes');
const schemeRoutes = require('./routes/scheme.routes');
const analyticsRoutes = require('./routes/analytics.routes');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
const corsOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000').split(',');
app.use(cors({
    origin: corsOrigins,
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request Logging Middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    if (req.body && Object.keys(req.body).length > 0) {
        console.log('Body:', JSON.stringify(req.body));
    }
    next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Universal Cables Incentive Management System API is running',
        timestamp: new Date().toISOString()
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/master', masterRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/approvals', approvalRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/schemes', schemeRoutes);
app.use('/api/analytics', analyticsRoutes);

// Serve Uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Debug Routes (Temporary)
const debugRoutes = require('./routes/debug.routes');
app.use('/api/debug', debugRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

// Serve Static Frontend (Place after API routes)

// Check if 'public' folder exists locally (Production/Bundled structure)
let buildPath = path.join(__dirname, 'public');

// If not, verify if we are in dev environment and try sibling folder
if (!fs.existsSync(buildPath)) {
    buildPath = path.join(__dirname, '../frontend/build');
}

console.log(`Serving static frontend from: ${buildPath}`);

// Serve static files
app.use(express.static(buildPath));

// Handle React Routing (Catch-all for non-API routes)
app.get('*', (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
});

// Start server
const startServer = async () => {
    try {
        // Test database connection
        const dbConnected = await testConnection();

        if (!dbConnected) {
            console.error('⚠ WARNING: Database connection failed. Please ensure XAMPP MySQL is running.');
            console.log('Server will start but database features will not work.');
        }

        app.listen(PORT, () => {
            console.log('='.repeat(60));
            console.log('Universal Cables Limited - Incentive Management System');
            console.log('='.repeat(60));
            console.log(`🚀 Server running on http://localhost:${PORT}`);
            console.log(`📊 API Health: http://localhost:${PORT}/api/health`);
            console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`🔗 CORS Origin: ${process.env.CORS_ORIGIN || 'http://localhost:3000'}`);
            console.log('='.repeat(60));
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();

module.exports = app;
