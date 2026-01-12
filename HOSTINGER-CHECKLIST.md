# Hostinger Deployment Checklist

## ✅ Pre-Deployment (Completed)
- [x] Created production environment files
- [x] Updated all configurations to use environment variables
- [x] Created .gitignore to protect sensitive files
- [x] Pushed code to Git repository
- [x] Created deployment documentation

## 📋 Deployment Steps

### 1. Database Setup on Hostinger
- [ ] Log into Hostinger control panel
- [ ] Access phpMyAdmin for database `u109567155_universal`
- [ ] Import `backend/database-schema.sql`
- [ ] Verify tables are created successfully

### 2. Backend Deployment
- [ ] Upload `backend/` folder to Hostinger (or pull from Git)
- [ ] Copy `.env.production` to `.env` in backend directory
- [ ] SSH into server and run:
  ```bash
  cd backend
  npm install --production
  ```
- [ ] Test database connection:
  ```bash
  node verify-production.js
  ```
- [ ] Start backend server:
  ```bash
  npm start
  # or with PM2:
  pm2 start server.js --name ucl-backend
  ```

### 3. Frontend Deployment
- [ ] Copy `.env.production` to `.env` in frontend directory
- [ ] Build frontend locally:
  ```bash
  cd frontend
  npm install
  npm run build
  ```
- [ ] Upload contents of `frontend/build/*` to Hostinger `public_html/` directory
- [ ] Create/update `.htaccess` for React Router (see DEPLOYMENT.md)

### 4. Verification
- [ ] Test API health endpoint:
  ```
  https://lightyellow-lapwing-816511.hostingersite.com/api/health
  ```
- [ ] Access frontend:
  ```
  https://lightyellow-lapwing-816511.hostingersite.com
  ```
- [ ] Test login functionality
- [ ] Verify backend logs show proper CORS origin
- [ ] Check database queries are working

## 🔧 Quick Commands

### Test Production Database Connection (Before Deployment)
```bash
cd backend
cp .env.production .env
node verify-production.js
```

### Build Frontend for Production
```bash
cd frontend
cp .env.production .env
npm run build
```

### Upload via Git (on Hostinger server)
```bash
git clone https://github.com/shrikaanth/universal.git
cd universal
cd backend && cp .env.production .env
npm install --production
```

## ⚠️ Important Notes

1. **Database Credentials**: Already configured in `.env.production`
   - Host: `localhost` (on Hostinger server)
   - Database: `u109567155_universal`
   - User: `u109567155_universal`

2. **API Endpoint**: Frontend configured to use:
   - `https://lightyellow-lapwing-816511.hostingersite.com/api`

3. **CORS**: Backend configured to accept requests from:
   - `https://lightyellow-lapwing-816511.hostingersite.com`

## 📞 Support Files
- Detailed guide: `DEPLOYMENT.md`
- Verify script: `backend/verify-production.js`
- Environment examples: `.env.example` files
