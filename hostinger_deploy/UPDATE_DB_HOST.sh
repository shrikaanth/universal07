#!/bin/bash
# =====================================================
# UPDATE DB_HOST TO localhost (FIX FOR HOSTINGER)
# =====================================================
# Run this script on Hostinger via SSH
# =====================================================

echo "🔧 Updating DB_HOST to localhost..."

# Navigate to app directory
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html

# Backup current .env
if [ -f .env ]; then
    cp .env .env.backup.$(date +%Y%m%d_%H%M%S)
    echo "✅ Backed up .env file"
fi

# Update DB_HOST to localhost
if [ -f .env ]; then
    # Replace DB_HOST=127.0.0.1 with DB_HOST=localhost
    sed -i 's/^DB_HOST=127\.0\.0\.1$/DB_HOST=localhost/' .env
    
    # If DB_HOST doesn't exist, add it
    if ! grep -q "^DB_HOST=" .env; then
        echo "DB_HOST=localhost" >> .env
    fi
    
    echo "✅ Updated .env file"
    echo ""
    echo "Current DB_HOST setting:"
    grep "^DB_HOST=" .env
else
    echo "❌ .env file not found!"
    echo "Creating new .env file..."
    cat > .env << 'ENVEOF'
NODE_ENV=production
PORT=5001
DB_HOST=localhost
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
echo "✅ Done! Please restart the app from hPanel."


