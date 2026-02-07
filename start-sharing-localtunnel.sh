#!/bin/bash

# 🔗 Universal Cables - Quick Share with localtunnel
# No signup required! Instant sharing.

echo "🔗 Starting Universal Cables App Sharing (localtunnel)..."
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if localtunnel is installed
if ! command -v lt &> /dev/null; then
    echo "${RED}❌ localtunnel is not installed!${NC}"
    echo ""
    echo "Install it:"
    echo "  npm install -g localtunnel"
    exit 1
fi

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

# Check if directories exist
if [ ! -d "$BACKEND_DIR" ]; then
    echo "${RED}❌ Backend directory not found: $BACKEND_DIR${NC}"
    exit 1
fi

if [ ! -d "$FRONTEND_DIR" ]; then
    echo "${RED}❌ Frontend directory not found: $FRONTEND_DIR${NC}"
    exit 1
fi

echo "${GREEN}✅ Found backend and frontend directories${NC}"
echo ""

# Function to check if port is in use
check_port() {
    lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null 2>&1
}

# Check if ports are already in use
if check_port 5001; then
    echo "${YELLOW}⚠️  Port 5001 is already in use${NC}"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

if check_port 3000; then
    echo "${YELLOW}⚠️  Port 3000 is already in use${NC}"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $RELLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo ""
echo "${GREEN}📦 Starting backend server...${NC}"
cd "$BACKEND_DIR"
npm start > /tmp/universal-backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"
sleep 3

echo ""
echo "${GREEN}📦 Starting frontend server...${NC}"
cd "$FRONTEND_DIR"
npm start > /tmp/universal-frontend.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"
sleep 5

echo ""
echo "${GREEN}🌐 Starting localtunnel tunnels...${NC}"
echo ""

# Start backend tunnel
echo "${YELLOW}Backend tunnel (port 5001):${NC}"
lt --port 5001 --subdomain universal-backend > /tmp/lt-backend.log 2>&1 &
LT_BACKEND_PID=$!
sleep 3

# Start frontend tunnel
echo "${YELLOW}Frontend tunnel (port 3000):${NC}"
lt --port 3000 --subdomain universal-frontend > /tmp/lt-frontend.log 2>&1 &
LT_FRONTEND_PID=$!
sleep 3

echo ""
echo "${GREEN}✅ All services started!${NC}"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "${GREEN}📋 YOUR SHAREABLE URLs:${NC}"
echo ""
echo "Backend URL: ${YELLOW}https://universal-backend.loca.lt${NC}"
echo "Frontend URL: ${YELLOW}https://universal-frontend.loca.lt${NC}"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "${YELLOW}⚠️  NEXT STEPS:${NC}"
echo ""
echo "1. Update frontend/.env with:"
echo "   ${GREEN}REACT_APP_API_URL=https://universal-backend.loca.lt/api${NC}"
echo ""
echo "2. Restart frontend (Ctrl+C in frontend terminal, then npm start)"
echo ""
echo "3. Share this URL with others:"
echo "   ${GREEN}https://universal-frontend.loca.lt${NC}"
echo ""
echo "${YELLOW}⚠️  Note:${NC} First-time visitors need to click 'Continue' on warning page"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Press Ctrl+C to stop all services..."
echo ""

# Wait for interrupt
trap "echo ''; echo '${RED}Stopping all services...${NC}'; kill $BACKEND_PID $FRONTEND_PID $LT_BACKEND_PID $LT_FRONTEND_PID 2>/dev/null; exit" INT

# Keep script running
wait

