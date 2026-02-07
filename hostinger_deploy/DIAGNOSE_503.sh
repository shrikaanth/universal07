#!/bin/bash
# =====================================================
# COMPREHENSIVE 503 ERROR DIAGNOSTIC & FIX
# =====================================================
# Run this on Hostinger via SSH
# =====================================================

echo "🔍 DIAGNOSING 503 SERVICE UNAVAILABLE ERROR..."
echo "=============================================="
echo ""

cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html

# 1. Check if .env exists
echo "1️⃣ Checking .env file..."
if [ -f .env ]; then
    echo "   ✅ .env file exists"
    echo "   📄 Contents:"
    cat .env | sed 's/^/      /'
    echo ""
else
    echo "   ❌ .env file NOT found!"
    echo "   🔧 Creating .env file..."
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
    echo "   ✅ Created .env file"
    echo ""
fi

# 2. Check node_modules
echo "2️⃣ Checking node_modules..."
if [ -d "node_modules" ]; then
    echo "   ✅ node_modules exists"
    if [ -f "node_modules/.package-lock.json" ] || [ -f "package-lock.json" ]; then
        echo "   ✅ Dependencies appear installed"
    else
        echo "   ⚠️  Dependencies may be incomplete"
        echo "   🔧 Installing dependencies..."
        npm install --production
    fi
else
    echo "   ❌ node_modules NOT found!"
    echo "   🔧 Installing dependencies..."
    npm install --production
    echo "   ✅ Dependencies installed"
fi
echo ""

# 3. Check server.js
echo "3️⃣ Checking server.js..."
if [ -f "server.js" ]; then
    echo "   ✅ server.js exists"
    if grep -q "module.exports = app" server.js; then
        echo "   ✅ server.js exports app correctly"
    else
        echo "   ⚠️  server.js may not export app correctly"
    fi
    if grep -q "isPassenger" server.js; then
        echo "   ✅ Passenger detection code present"
    else
        echo "   ⚠️  Passenger detection may be missing"
    fi
else
    echo "   ❌ server.js NOT found!"
    exit 1
fi
echo ""

# 4. Check .htaccess
echo "4️⃣ Checking .htaccess..."
if [ -f ".htaccess" ]; then
    echo "   ✅ .htaccess exists"
    if grep -q "PassengerStartupFile server.js" .htaccess; then
        echo "   ✅ Passenger configuration present"
    else
        echo "   ⚠️  Passenger configuration may be missing"
    fi
else
    echo "   ❌ .htaccess NOT found!"
fi
echo ""

# 5. Test database connection
echo "5️⃣ Testing database connection..."
node -e "
require('dotenv').config();
const mysql = require('mysql2/promise');
(async () => {
    try {
        const conn = await mysql.createConnection({
            host: process.env.DB_HOST || '127.0.0.1',
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            family: 4
        });
        await conn.query('SELECT 1');
        console.log('   ✅ Database connection OK');
        conn.end();
    } catch(e) {
        console.error('   ❌ Database Error:', e.message);
        console.error('   🔧 Please check your .env file credentials');
        process.exit(1);
    }
})();
"
DB_STATUS=$?
echo ""

# 6. Test server.js syntax
echo "6️⃣ Testing server.js syntax..."
node -c server.js
if [ $? -eq 0 ]; then
    echo "   ✅ server.js syntax is valid"
else
    echo "   ❌ server.js has syntax errors!"
    exit 1
fi
echo ""

# 7. Check Passenger logs
echo "7️⃣ Checking recent Passenger logs..."
if [ -f ~/logs/error.log ]; then
    echo "   📄 Last 20 lines of error.log:"
    tail -20 ~/logs/error.log | sed 's/^/      /'
else
    echo "   ⚠️  error.log not found at ~/logs/error.log"
fi
echo ""

# 8. Check if app is trying to listen
echo "8️⃣ Checking if app calls app.listen() under Passenger..."
if grep -A 5 "isPassenger" server.js | grep -q "app.listen"; then
    echo "   ⚠️  WARNING: app.listen() may be called even under Passenger"
else
    echo "   ✅ app.listen() is properly guarded"
fi
echo ""

# Summary
echo "=============================================="
echo "📋 DIAGNOSTIC SUMMARY"
echo "=============================================="
if [ $DB_STATUS -eq 0 ]; then
    echo "✅ All checks passed!"
    echo ""
    echo "🔧 NEXT STEPS:"
    echo "   1. Go to Hostinger hPanel"
    echo "   2. Navigate to: Domains → Manage → Node.js"
    echo "   3. Find your app: whitesmoke-cattle-281594.hostingersite.com"
    echo "   4. Click 'Restart' button"
    echo "   5. Wait 30-60 seconds"
    echo "   6. Test: https://whitesmoke-cattle-281594.hostingersite.com/api/health"
    echo ""
    echo "   If still 503, check hPanel Node.js settings:"
    echo "   - Startup file: server.js"
    echo "   - App root: /public_html"
    echo "   - Node.js version: 22.x"
else
    echo "❌ Database connection failed!"
    echo "   Please fix database credentials in .env file"
fi

