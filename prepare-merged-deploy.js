const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');

// Paths
const rootDir = __dirname;
const frontendDir = path.join(rootDir, 'frontend');
const backendDir = path.join(rootDir, 'backend');
const deployDir = path.join(rootDir, 'final_deploy');
const distZip = path.join(rootDir, 'ucl-merged-deploy.zip');

console.log('🚀 Starting Merged Deployment Packager...');

try {
    // 1. Cleanup & Init
    if (fs.existsSync(deployDir)) {
        fs.rmSync(deployDir, { recursive: true, force: true });
    }
    fs.mkdirSync(deployDir);

    // 2. Build Frontend
    console.log('\n📦 [1/5] Building Frontend...');
    // Ensure .env.production exists
    const envProdPath = path.join(frontendDir, '.env.production');
    if (!fs.existsSync(envProdPath)) {
        fs.writeFileSync(envProdPath, 'REACT_APP_API_URL=/api\n');
    }

    // Build
    execSync('npm run build', { cwd: frontendDir, stdio: 'inherit' });

    // 3. Copy Backend Files to Root of Deploy Dir
    console.log('\n📂 [2/5] Copying Backend Files...');
    const backendFiles = fs.readdirSync(backendDir);
    const excludeList = [
        'node_modules', '.git', '.env', 'public', 'backend.log', 'server.log', 'start.log'
    ];

    backendFiles.forEach(file => {
        if (!excludeList.includes(file) && !file.endsWith('.zip') && !file.endsWith('.log')) {
            const srcPath = path.join(backendDir, file);
            const destPath = path.join(deployDir, file);
            const stat = fs.statSync(srcPath);

            if (stat.isDirectory()) {
                // Recursive copy for directories
                fs.cpSync(srcPath, destPath, { recursive: true });
            } else {
                fs.copyFileSync(srcPath, destPath);
            }
        }
    });

    // 4. Copy Frontend Build Files to Root of Deploy Dir
    console.log('\n🎨 [3/5] Merging Frontend into Root...');
    const buildDir = path.join(frontendDir, 'build');
    fs.cpSync(buildDir, deployDir, { recursive: true });

    // 3.5 [HARDCODED FIX] Overwrite database.js with Hardcoded Credentials
    console.log('\n🔒 [3.5] Applying Hardcoded Database Credentials...');
    const hardcodedDbContent = `
const mysql = require('mysql2/promise');

// HARDCODED CREDENTIALS FOR HOSTINGER
const poolConfig = {
    // Hostinger specific details
    host: 'localhost',
    user: 'u109567155_uclu',
    password: 'Shri9424518471@#$',
    database: 'u109567155_ulcdb',
    port: 3306,

    // Connection Pool Settings
    waitForConnections: true,
    connectionLimit: 20,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    connectTimeout: 20000,
    acquireTimeout: 20000,
    maxIdle: 10,
    idleTimeout: 60000,
    charset: 'utf8mb4',
    timezone: '+05:30'
};

const pool = mysql.createPool(poolConfig);

// Connection health check
let connectionHealthy = true;

setInterval(async () => {
    try {
        const connection = await pool.getConnection();
        await connection.query('SELECT 1');
        connection.release();
        if (!connectionHealthy) {
            console.log('✓ Database connection restored');
            connectionHealthy = true;
        }
    } catch (error) {
        connectionHealthy = false;
        console.error('⚠ Database health check failed:', error.message);
    }
}, 30000);

const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        await connection.query('SELECT 1');
        console.log('✓ Database connected (Hardcoded)');
        connection.release();
        return true;
    } catch (error) {
        console.error('✗ Database connection failed:', error.message);
        return false;
    }
};

module.exports = {
    pool,
    testConnection,
    isConnectionHealthy: () => connectionHealthy
};
`;
    fs.writeFileSync(path.join(deployDir, 'config', 'database.js'), hardcodedDbContent);

    // 5. Generate ROBUST server.js
    console.log('\n🔧 [4/5] Generating Robust server.js...');

    const serverContent = `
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
`;

    // Overwrite server.js
    fs.writeFileSync(path.join(deployDir, 'server.js'), serverContent);

    // 6. Add Database Dump
    console.log('   Adding Database Dump...');
    if (fs.existsSync(path.join(rootDir, 'full_database_export.sql'))) {
        fs.copyFileSync(path.join(rootDir, 'full_database_export.sql'), path.join(deployDir, 'database.sql'));
    }

    // 7. Zip It
    console.log('\n🤐 [5/5] Zipping Final Package...');
    const zip = new AdmZip();
    zip.addLocalFolder(deployDir);
    zip.writeZip(distZip);

    console.log('\n✅ MERGED DEPLOYMENT READY!');
    console.log('🎉 Login Debugging Fixes Applied');
    console.log(`\n🎉 File: ${distZip}`);

} catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error.stack);
}
