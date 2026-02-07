const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DEPLOY_DIR = path.join(__dirname, 'hostinger_deploy');
const BACKEND_DIR = path.join(__dirname, 'backend');
const FRONTEND_BUILD = path.join(__dirname, 'frontend', 'build');

console.log('🚀 Preparing Hostinger Deployment Package...\n');

// Clean and create deploy directory
if (fs.existsSync(DEPLOY_DIR)) {
    console.log('Cleaning existing deploy directory...');
    execSync(`rm -rf "${DEPLOY_DIR}"`);
}
fs.mkdirSync(DEPLOY_DIR, { recursive: true });

// Copy backend files
console.log('📦 Copying backend files...');
const backendFiles = [
    'config', 'middleware', 'routes', 'services', 'utils', 'seeders',
    'server.js', 'package.json', 'package-lock.json'
];

backendFiles.forEach(file => {
    const src = path.join(BACKEND_DIR, file);
    const dest = path.join(DEPLOY_DIR, file);
    
    if (fs.existsSync(src)) {
        if (fs.statSync(src).isDirectory()) {
            execSync(`cp -r "${src}" "${dest}"`);
        } else {
            fs.copyFileSync(src, dest);
        }
        console.log(`  ✓ ${file}`);
    }
});

// Copy frontend build to backend/public
console.log('\n📦 Copying frontend build...');
const publicDir = path.join(DEPLOY_DIR, 'public');
if (fs.existsSync(FRONTEND_BUILD)) {
    execSync(`cp -r "${FRONTEND_BUILD}" "${publicDir}"`);
    console.log('  ✓ Frontend build copied to public/');
} else {
    console.error('  ✗ Frontend build not found! Please run: cd frontend && npm run build');
    process.exit(1);
}

// Create .htaccess for Hostinger
console.log('\n📝 Creating .htaccess...');
const htaccess = `DirectoryIndex index.html

RewriteEngine On

# Handle API requests - proxy to Node.js on port 5001
RewriteCond %{REQUEST_URI} ^/api
RewriteRule ^api/(.*) http://127.0.0.1:5001/api/$1 [P,L]

# Serve static files if they exist
RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]

# Fallback to index.html for React Router (SPA)
RewriteRule ^ index.html [L]

# Passenger Configuration for Node.js
PassengerAppRoot /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
PassengerAppType node
PassengerStartupFile server.js
PassengerNodejs /opt/alt/alt-nodejs22/root/bin/node
PassengerBaseURI /
`;
fs.writeFileSync(path.join(DEPLOY_DIR, '.htaccess'), htaccess);
console.log('  ✓ .htaccess created');

// Create .env.example
console.log('\n📝 Creating .env.example...');
const envExample = `NODE_ENV=production
PORT=5001

DB_HOST=localhost
DB_USER=u109567155_uclu
DB_PASSWORD="Your_Database_Password_Here"
DB_NAME=u109567155_ulcdb
DB_PORT=3306

JWT_SECRET=super_secret_jwt_key_For_Universal_Cables_2025!
JWT_EXPIRES_IN=24h

CORS_ORIGIN=https://whitesmoke-cattle-281594.hostingersite.com
`;
fs.writeFileSync(path.join(DEPLOY_DIR, '.env.example'), envExample);
console.log('  ✓ .env.example created');

// Create package.json if it doesn't exist
console.log('\n📝 Verifying package.json...');
const packageJson = JSON.parse(fs.readFileSync(path.join(BACKEND_DIR, 'package.json'), 'utf8'));
fs.writeFileSync(path.join(DEPLOY_DIR, 'package.json'), JSON.stringify(packageJson, null, 2));
console.log('  ✓ package.json ready');

// Create deployment README
console.log('\n📝 Creating deployment README...');
const readme = `# Hostinger Deployment Guide

## Quick Deployment Steps

1. **Upload Files**
   - Upload all files from this ZIP to: \`/home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html/\`

2. **Set Environment Variables**
   - In Hostinger hPanel, go to Node.js App settings
   - Set environment variables:
     - NODE_ENV=production
     - PORT=5001
     - DB_HOST=localhost
     - DB_USER=u109567155_uclu
     - DB_PASSWORD=Your_Database_Password
     - DB_NAME=u109567155_ulcdb
     - DB_PORT=3306
     - JWT_SECRET=super_secret_jwt_key_For_Universal_Cables_2025!
     - JWT_EXPIRES_IN=24h
     - CORS_ORIGIN=https://whitesmoke-cattle-281594.hostingersite.com

3. **Install Dependencies**
   - SSH into your Hostinger account
   - Navigate to: \`cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html\`
   - Run: \`npm install --production\`

4. **Import Database**
   - Go to phpMyAdmin in hPanel
   - Select database: \`u109567155_ulcdb\`
   - Import the SQL file: \`HOSTINGER_DATABASE.sql\`

5. **Restart Node.js App**
   - In hPanel, go to Node.js App
   - Click "Restart" button

6. **Verify**
   - Visit: https://whitesmoke-cattle-281594.hostingersite.com/api/health
   - Should return: \`{"status":"ok"}\`

## Default Login
- Username: \`admin\`
- Password: \`admin123\`

## File Structure
- \`server.js\` - Main Node.js server
- \`public/\` - Frontend React build
- \`.htaccess\` - Apache configuration
- \`routes/\` - API routes
- \`config/\` - Configuration files

## Troubleshooting
- If 503 error: Restart Node.js app in hPanel
- If database error: Check credentials in .env
- If API not working: Check .htaccess proxy rules
`;
fs.writeFileSync(path.join(DEPLOY_DIR, 'DEPLOYMENT_README.md'), readme);
console.log('  ✓ DEPLOYMENT_README.md created');

console.log('\n✅ Deployment package prepared successfully!');
console.log(`📁 Location: ${DEPLOY_DIR}\n`);



