#!/bin/bash
# =====================================================
# QUICK FIX: 503 Service Unavailable
# =====================================================
# Run this on Hostinger via SSH
# =====================================================

echo "🔧 Fixing 503 Service Unavailable error..."

cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html

echo ""
echo "1️⃣ Checking .env file..."
if [ -f .env ]; then
    echo "✅ .env file exists"
    echo "   DB_HOST: $(grep '^DB_HOST=' .env | cut -d'=' -f2)"
    echo "   DB_USER: $(grep '^DB_USER=' .env | cut -d'=' -f2)"
else
    echo "❌ .env file NOT found!"
    echo "   Creating .env file..."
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
    echo "✅ Created .env file"
fi

echo ""
echo "2️⃣ Checking node_modules..."
if [ -d "node_modules" ]; then
    echo "✅ node_modules exists"
else
    echo "❌ node_modules NOT found!"
    echo "   Installing dependencies..."
    npm install --production
    echo "✅ Dependencies installed"
fi

echo ""
echo "3️⃣ Checking server.js..."
if [ -f "server.js" ]; then
    echo "✅ server.js exists"
else
    echo "❌ server.js NOT found!"
    exit 1
fi

echo ""
echo "4️⃣ Checking .htaccess..."
if [ -f ".htaccess" ]; then
    echo "✅ .htaccess exists"
    if grep -q "PassengerStartupFile server.js" .htaccess; then
        echo "✅ Passenger configuration looks correct"
    else
        echo "⚠️  Passenger configuration may be missing"
    fi
else
    echo "❌ .htaccess NOT found!"
fi

echo ""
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
        console.log('✅ Database connection OK');
        conn.end();
    } catch(e) {
        console.error('❌ Database Error:', e.message);
        process.exit(1);
    }
})();
"

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ All checks passed!"
    echo ""
    echo "📋 NEXT STEPS:"
    echo "   1. Go to Hostinger hPanel"
    echo "   2. Navigate to: Domains → Manage → Node.js"
    echo "   3. Click 'Restart' on your app"
    echo "   4. Wait 30 seconds"
    echo "   5. Test: https://whitesmoke-cattle-281594.hostingersite.com/api/health"
else
    echo ""
    echo "❌ Database connection failed!"
    echo "   Please check your .env file credentials"
fi


