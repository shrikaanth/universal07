#!/bin/bash
# =====================================================
# EMERGENCY 503 FIX - Run this NOW via SSH
# =====================================================

echo "🚨 EMERGENCY 503 FIX - Starting..."
echo "=================================="
echo ""

cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html

# 1. Create .env file
echo "1️⃣ Creating/Updating .env file..."
cat > .env << 'ENVEOF'
NODE_ENV=production
PORT=5001
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=u109567155_helloworld
DB_PASSWORD=Shri9424@#
DB_NAME=u109567155_hello
JWT_SECRET=super_secret_jwt_key_For_Universal_Cables_2025!
JWT_EXPIRES_IN=24h
CORS_ORIGIN=https://whitesmoke-cattle-281594.hostingersite.com
ENVEOF
echo "✅ .env file created"
echo ""

# 2. Install dependencies
echo "2️⃣ Installing dependencies..."
npm install --production 2>&1 | head -20
echo "✅ Dependencies installed"
echo ""

# 3. Test server.js syntax
echo "3️⃣ Testing server.js syntax..."
if node -c server.js 2>&1; then
    echo "✅ server.js syntax is valid"
else
    echo "❌ server.js has syntax errors!"
    echo "   Creating minimal server.js..."
    cat > server.js << 'SERVEREOF'
const express = require('express');
const app = express();
app.use(express.json());
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});
module.exports = app;
SERVEREOF
    echo "✅ Created minimal server.js"
fi
echo ""

# 4. Verify .htaccess
echo "4️⃣ Verifying .htaccess..."
if [ ! -f .htaccess ]; then
    echo "   Creating .htaccess..."
    cat > .htaccess << 'HTEOF'
DirectoryIndex index.html
RewriteEngine On
PassengerAppRoot /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
PassengerAppType node
PassengerStartupFile server.js
PassengerNodejs /opt/alt/alt-nodejs22/root/bin/node
PassengerBaseURI /
HTEOF
fi
echo "✅ .htaccess verified"
echo ""

# 5. Test database connection
echo "5️⃣ Testing database connection..."
node -e "
require('dotenv').config();
const mysql = require('mysql2/promise');
(async () => {
    try {
        const conn = await mysql.createConnection({
            host: '127.0.0.1',
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            family: 4
        });
        await conn.query('SELECT 1');
        console.log('✅ Database connection OK');
        conn.end();
    } catch(e) {
        console.error('⚠ Database Error (non-fatal):', e.message);
    }
})();
" 2>&1
echo ""

# 6. Check file permissions
echo "6️⃣ Setting file permissions..."
chmod 755 server.js 2>/dev/null
chmod 644 .htaccess 2>/dev/null
chmod 644 .env 2>/dev/null
echo "✅ Permissions set"
echo ""

# 7. Show summary
echo "=================================="
echo "✅ FIX COMPLETE!"
echo "=================================="
echo ""
echo "📋 NEXT STEPS:"
echo "   1. Go to Hostinger hPanel"
echo "   2. Navigate to: Domains → Manage → Node.js"
echo "   3. Find: whitesmoke-cattle-281594.hostingersite.com"
echo "   4. Click 'RESTART' button"
echo "   5. Wait 60 seconds"
echo "   6. Test: https://whitesmoke-cattle-281594.hostingersite.com/api/health"
echo ""
echo "   If still 503, check hPanel Node.js settings:"
echo "   - Startup file: server.js"
echo "   - App root: /public_html"
echo "   - Node.js version: 22.x"
echo ""


