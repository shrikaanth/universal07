# Universal Cables Incentive System - Hostinger VPS Deployment

## 📦 Package Contents
- `/routes/` - API route handlers (with latest category CRUD)
- `/middleware/` - Authentication middleware
- `/config/` - Database configuration
- `/services/` - Business logic (incentive calculation)
- `/public/` - Built React frontend
- `/migrations/` - Database migrations
- `server.js` - Main server entry point
- `ecosystem.config.js` - PM2 configuration

## 🚀 Deployment Steps

### 1. Upload & Extract
```bash
# Upload hostinger_deploy_final.zip to your VPS
unzip hostinger_deploy_final.zip
cd hostinger_deploy_final
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment
```bash
cp .env.example .env
nano .env
```

Update these values:
```env
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=universal_cables
JWT_SECRET=your_secure_random_string_here
PORT=5004
NODE_ENV=production
```

### 4. Setup Database
```bash
# Create database
mysql -u root -p -e "CREATE DATABASE universal_cables;"

# Import schema
mysql -u your_db_user -p universal_cables < database-schema-only.sql

# Run migrations
mysql -u your_db_user -p universal_cables < migrations/machine_categories.sql
mysql -u your_db_user -p universal_cables < migrations/oc_stages.sql
```

### 5. Start with PM2
```bash
# Install PM2 globally if not installed
npm install -g pm2

# Start the application
pm2 start ecosystem.config.js

# Save PM2 configuration for auto-restart
pm2 save
pm2 startup
```

### 6. Configure Nginx (if needed)
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5004;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 📋 PM2 Commands
```bash
pm2 status           # Check status
pm2 logs             # View logs
pm2 restart all      # Restart application
pm2 stop all         # Stop application
```

## 🔑 Default Admin Login
- Email: admin@universal.com
- Password: admin123

**⚠️ Change the default password after first login!**

---
Generated: January 28, 2025
