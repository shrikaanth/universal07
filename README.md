# Universal Cables Limited - Incentive Management System

Production-ready employee incentive management system for manufacturing operations.

## 🚀 Quick Start

### Development Setup
```bash
# Backend
cd backend
cp .env.example .env
npm install
npm start

# Frontend
cd frontend  
cp .env.example .env
npm install
npm start
```

### Production Deployment (Hostinger)
See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete instructions.

Quick checklist: [HOSTINGER-CHECKLIST.md](./HOSTINGER-CHECKLIST.md)

## 📁 Project Structure

```
├── backend/              # Node.js/Express API
│   ├── config/          # Database & app configuration
│   ├── routes/          # API routes
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth & validation
│   ├── utils/           # Helper functions
│   └── .env.production  # Production environment (DO NOT COMMIT)
├── frontend/            # React application
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── api/         # API integration
│   │   └── context/     # React context
│   └── .env.production  # Production environment (DO NOT COMMIT)
└── DEPLOYMENT.md        # Full deployment guide
```

## 🔧 Environment Configuration

All sensitive credentials are managed via environment variables:
- Backend: `backend/.env` (from `.env.example` or `.env.production`)
- Frontend: `frontend/.env` (from `.env.example` or `.env.production`)

**Important**: `.env.production` files contain production credentials - never commit these to version control!

## 📊 Database

Schema: `backend/database-schema.sql`

Production database:
- Host: Hostinger MySQL server
- Database: `u109567155_universal`
- Already configured in `.env.production`

## 🌐 Production URLs

- Frontend: https://lightyellow-lapwing-816511.hostingersite.com
- Backend API: https://lightyellow-lapwing-816511.hostingersite.com/api
- Health Check: https://lightyellow-lapwing-816511.hostingersite.com/api/health

## 📖 Documentation

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Complete deployment guide
- [HOSTINGER-CHECKLIST.md](./HOSTINGER-CHECKLIST.md) - Deployment checklist
- See `backend/` and `frontend/` README files for component-specific documentation

## ✅ Verification

Test backend connectivity:
```bash
cd backend
node verify-production.js
```

## 🔒 Security

- Environment files (.env) are git-ignored
- Production credentials separated from code
- CORS configured for production domain only
- JWT-based authentication

---

**Status**: ✅ Production Ready  
**Last Updated**: January 12, 2026
