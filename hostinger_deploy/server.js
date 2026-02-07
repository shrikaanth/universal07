const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables FIRST
dotenv.config();

// Import database with error handling
let testConnection;
try {
    const dbModule = require('./config/database');
    testConnection = dbModule.testConnection;
    console.log('✅ Database module loaded');
} catch (err) {
    console.error('⚠ Failed to load database module:', err.message);
    testConnection = async () => {
        console.error('⚠ Database module not available');
        return false;
    };
}

// Import routes with error handling (don't crash if route fails)
let authRoutes, masterRoutes, productionRoutes, approvalRoutes, reportRoutes;
let dashboardRoutes, uploadRoutes, schemeRoutes, analyticsRoutes, debugRoutes;

try {
    authRoutes = require('./routes/auth.routes');
    console.log('✅ Loaded auth routes');
} catch (err) {
    console.error('⚠ Failed to load auth routes:', err.message);
    authRoutes = null;
}

try {
    masterRoutes = require('./routes/master.routes');
    console.log('✅ Loaded master routes');
} catch (err) {
    console.error('⚠ Failed to load master routes:', err.message);
    masterRoutes = null;
}

try {
    productionRoutes = require('./routes/production.routes');
    console.log('✅ Loaded production routes');
} catch (err) {
    console.error('⚠ Failed to load production routes:', err.message);
    productionRoutes = null;
}

try {
    approvalRoutes = require('./routes/approval.routes');
    console.log('✅ Loaded approval routes');
} catch (err) {
    console.error('⚠ Failed to load approval routes:', err.message);
    approvalRoutes = null;
}

try {
    reportRoutes = require('./routes/report.routes');
    console.log('✅ Loaded report routes');
} catch (err) {
    console.error('⚠ Failed to load report routes:', err.message);
    reportRoutes = null;
}

try {
    dashboardRoutes = require('./routes/dashboard.routes');
    console.log('✅ Loaded dashboard routes');
} catch (err) {
    console.error('⚠ Failed to load dashboard routes:', err.message);
    dashboardRoutes = null;
}

try {
    uploadRoutes = require('./routes/upload.routes');
    console.log('✅ Loaded upload routes');
} catch (err) {
    console.error('⚠ Failed to load upload routes:', err.message);
    uploadRoutes = null;
}

try {
    schemeRoutes = require('./routes/scheme.routes');
    console.log('✅ Loaded scheme routes');
} catch (err) {
    console.error('⚠ Failed to load scheme routes:', err.message);
    schemeRoutes = null;
}

try {
    analyticsRoutes = require('./routes/analytics.routes');
    console.log('✅ Loaded analytics routes');
} catch (err) {
    console.error('⚠ Failed to load analytics routes:', err.message);
    analyticsRoutes = null;
}

try {
    debugRoutes = require('./routes/debug.routes');
    console.log('✅ Loaded debug routes');
} catch (err) {
    console.error('⚠ Failed to load debug routes:', err.message);
    debugRoutes = null;
}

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

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Universal Cables Incentive Management System API is running',
        timestamp: new Date().toISOString()
    });
});

// API Routes (only register if loaded successfully)
if (authRoutes) app.use('/api/auth', authRoutes);
if (masterRoutes) app.use('/api/master', masterRoutes);
if (productionRoutes) app.use('/api/production', productionRoutes);
if (approvalRoutes) app.use('/api/approvals', approvalRoutes);
if (reportRoutes) app.use('/api/reports', reportRoutes);
if (dashboardRoutes) app.use('/api/dashboard', dashboardRoutes);
if (uploadRoutes) app.use('/api/upload', uploadRoutes);
if (schemeRoutes) app.use('/api/schemes', schemeRoutes);
if (analyticsRoutes) app.use('/api/analytics', analyticsRoutes);
if (debugRoutes) app.use('/api/debug', debugRoutes);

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
const path = require('path');
const fs = require('fs');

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
// Only if public folder exists
if (fs.existsSync(buildPath) && fs.existsSync(path.join(buildPath, 'index.html'))) {
    app.get('*', (req, res) => {
        res.sendFile(path.join(buildPath, 'index.html'));
    });
    console.log('✅ Static frontend will be served');
} else {
    console.warn('⚠ Frontend build not found, API-only mode');
    app.get('*', (req, res) => {
        res.json({ message: 'API is running. Frontend not found.' });
    });
}

// CRITICAL: For Hostinger Passenger, DO NOT call app.listen()
// Passenger manages the server automatically
// Only start server manually if NOT running under Passenger

// Check if running under Passenger (Hostinger production)
// Passenger sets these environment variables
const isPassenger = process.env.PASSENGER_APP_ENV || 
                    process.env.PHUSION_PASSENGER_VERSION || 
                    process.env._?.includes('passenger') ||
                    false;

console.log('🔍 Environment Check:');
console.log(`   NODE_ENV: ${process.env.NODE_ENV || 'not set'}`);
console.log(`   PORT: ${process.env.PORT || 'not set'}`);
console.log(`   DB_HOST: ${process.env.DB_HOST || 'not set'}`);
console.log(`   Is Passenger: ${isPassenger ? 'YES' : 'NO'}`);
console.log(`   Passenger ENV: ${process.env.PASSENGER_APP_ENV || 'not set'}`);

if (!isPassenger) {
    // Local development - start server manually
    console.log('🔧 Starting in LOCAL DEVELOPMENT mode...');
    const startServer = async () => {
        try {
            // Test database connection (non-blocking)
            testConnection().then(connected => {
                if (connected) {
                    console.log('✅ Database connected successfully');
                } else {
                    console.error('⚠ WARNING: Database connection failed. Server will start but database features will not work.');
                }
            }).catch(err => {
                console.error('⚠ Database check error (non-fatal):', err.message);
            });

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
            console.error('❌ Failed to start server:', error);
            process.exit(1);
        }
    };

    startServer();
} else {
    // Production (Passenger) - DO NOT call app.listen()
    // Passenger will handle the server
    console.log('🚀 Running under Passenger (Hostinger Production)');
    console.log('📊 Testing database connection (non-blocking)...');
    
    // Test DB connection asynchronously (don't block startup)
    testConnection().then(connected => {
        if (connected) {
            console.log('✅ Database connected successfully');
        } else {
            console.error('⚠ WARNING: Database connection failed');
            console.error('   App will start but database features may not work.');
            console.error('   Please check your .env file and database credentials.');
        }
    }).catch(err => {
        console.error('⚠ Database check error (non-fatal):', err.message);
        console.error('   App will continue to start. Please check database configuration.');
    });
    
    console.log('✅ App initialized for Passenger');
    console.log('   Passenger will manage the server automatically');
}

// CRITICAL: Always export app for Passenger
// Passenger requires module.exports = app

module.exports = app;
