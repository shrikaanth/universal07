#!/bin/bash
# =====================================================
# QUICK FIX: IPv6 Connection Error (::1)
# =====================================================
# Run this on Hostinger via SSH to fix immediately
# =====================================================

echo "🔧 Fixing IPv6 connection issue..."

cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html

# Backup .env
if [ -f .env ]; then
    cp .env .env.backup.$(date +%Y%m%d_%H%M%S)
    echo "✅ Backed up .env"
fi

# Force DB_HOST to 127.0.0.1 (IPv4)
if [ -f .env ]; then
    # Replace any DB_HOST line with 127.0.0.1
    sed -i 's/^DB_HOST=.*/DB_HOST=127.0.0.1/' .env
    
    # If DB_HOST doesn't exist, add it
    if ! grep -q "^DB_HOST=" .env; then
        echo "DB_HOST=127.0.0.1" >> .env
    fi
    
    echo "✅ Updated DB_HOST to 127.0.0.1"
    echo ""
    echo "Current DB_HOST setting:"
    grep "^DB_HOST=" .env
else
    echo "❌ .env file not found!"
    exit 1
fi

echo ""
echo "✅ Fix applied! Please restart the app from hPanel."


