
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { testConnection, isConnectionHealthy } = require('./config/database');
const path = require('path');
const fs = require('fs');

// Load environment variables
const envPath = path.join(__dirname, '.env');
console.log('Loading .env from:', envPath);
if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    console.log('✅ .env file found and loaded');
} else {
    console.error('❌ .env file NOT found at ' + envPath);
    // Try looking in current directory as fallback if __dirname is weird
    dotenv.config(); 
}

// Debug Loaded Config
console.log('----------------------------------------');
console.log('   STARTUP CONFIG CHECK');
console.log('----------------------------------------');
console.log('DB_HOST:', process.env.DB_HOST || '(Default: localhost)');
console.log('DB_USER:', process.env.DB_USER || '(Default: root) <--- IF THIS SAYS ROOT, YOUR .ENV IS NOT WORKING');
console.log('DB_NAME:', process.env.DB_NAME || '(Default: universal_cables_incentive)');
console.log('PORT:   ', process.env.PORT || 5001);
console.log('----------------------------------------');

// Import Routes
const authRoutes = require('./routes/auth.routes');
const masterRoutes = require('./routes/master.routes');
const productionRoutes = require('./routes/production.routes');
const approvalRoutes = require('./routes/approval.routes');
const reportRoutes = require('./routes/report.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const uploadRoutes = require('./routes/upload.routes');
const schemeRoutes = require('./routes/scheme.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const debugRoutes = require('./routes/debug.routes');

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

// ============================================================
// DATABASE CONNECTION GUARD
// Intercepts API requests if DB is offline to prevent 500 errors
// ============================================================
app.use('/api', (req, res, next) => {
    // Skip checking for health/debug endpoints to allow diagnostics
    if (req.path === '/health' || req.path.startsWith('/debug')) {
        return next();
    }

    if (!isConnectionHealthy()) {
        return res.status(503).json({
            success: false,
            message: 'Database Connection Error',
            suggestion: 'Please check your database credentials in .env or run /api/debug/db-check'
        });
    }
    next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Universal Cables Incentive Management System API is running',
        db_status: isConnectionHealthy() ? 'connected' : 'disconnected',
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

// ==========================================
// MERGED STATIC FILE SERVING
// ==========================================
console.log('Serving merged frontend from root...');

// 1. Serve 'static' folder (JS/CSS)
app.use('/static', express.static(path.join(__dirname, 'static')));

// 2. Serve common root assets explicitly
const rootAssets = ['favicon.ico', 'logo192.png', 'logo512.png', 'manifest.json', 'robots.txt', 'asset-manifest.json'];
rootAssets.forEach(file => {
    app.get('/' + file, (req, res) => {
        const filePath = path.join(__dirname, file);
        if (fs.existsSync(filePath)) {
            res.sendFile(filePath);
        } else {
            res.status(404).end();
        }
    });
});

// 3. Handle React Routing (Catch-all)
app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
        return res.status(404).json({ message: 'API Route not found' });
    }
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server IMMEDIATELY (Non-blocking)
const startServer = async () => {
    app.listen(PORT, () => {
        console.log('Server running on port ' + PORT);
        
        // Check DB in background
        testConnection().then(connected => {
            if (!connected) {
                console.error('⚠ Database connection failed (App is running in Offline Mode)');
            } else {
                console.log('✓ Database connected');
            }
        }).catch(err => {
            console.error('⚠ Database check error:', err.message);
        });
    });
};

startServer();

module.exports = app;
