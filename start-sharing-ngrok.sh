#!/bin/bash

# 🚀 Universal Cables - Quick Share with ngrok
# This script starts your app and creates shareable URLs

echo "🚀 Starting Universal Cables App Sharing..."
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if ngrok is installed
if ! command -v ngrok &> /dev/null; then
    echo "${RED}❌ ngrok is not installed!${NC}"
    echo ""
    echo "Install it:"
    echo "  macOS: brew install ngrok"
    echo "  Or download: https://ngrok.com/download"
    echo ""
    echo "Then sign up at https://dashboard.ngrok.com and run:"
    echo "  ngrok config add-authtoken YOUR_TOKEN"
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
    echo "${YELLOW}⚠️  Port 5001 is already in use (backend might be running)${NC}"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

if check_port 3000; then
    echo "${YELLOW}⚠️  Port 3000 is already in use (frontend might be running)${NC}"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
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
echo "${GREEN}🌐 Starting ngrok tunnels...${NC}"
echo ""

# Start backend tunnel
echo "${YELLOW}Backend tunnel (port 5001):${NC}"
ngrok http 5001 > /tmp/ngrok-backend.log 2>&1 &
NGROK_BACKEND_PID=$!
sleep 2

# Start frontend tunnel
echo "${YELLOW}Frontend tunnel (port 3000):${NC}"
ngrok http 3000 > /tmp/ngrok-frontend.log 2>&1 &
NGROK_FRONTEND_PID=$!
sleep 3

echo ""
echo "${GREEN}✅ All services started!${NC}"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "${GREEN}📋 YOUR SHAREABLE URLs:${NC}"
echo ""
echo "Visit ngrok dashboard to see your URLs:"
echo "  ${YELLOW}http://127.0.0.1:4040${NC} (Backend tunnel)"
echo "  ${YELLOW}http://127.0.0.1:4041${NC} (Frontend tunnel - if available)"
echo ""
echo "Or check the ngrok logs:"
echo "  tail -f /tmp/ngrok-backend.log"
echo "  tail -f /tmp/ngrok-frontend.log"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "${YELLOW}⚠️  IMPORTANT:${NC}"
echo "1. Keep this terminal window OPEN"
echo "2. Copy the backend URL from ngrok dashboard"
echo "3. Update frontend/.env with:"
echo "   REACT_APP_API_URL=https://YOUR-BACKEND-URL.ngrok.io/api"
echo "4. Restart frontend after updating .env"
echo "5. Share the FRONTEND URL with others!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Press Ctrl+C to stop all services..."
echo ""

# Wait for interrupt
trap "echo ''; echo '${RED}Stopping all services...${NC}'; kill $BACKEND_PID $FRONTEND_PID $NGROK_BACKEND_PID $NGROK_FRONTEND_PID 2>/dev/null; exit" INT

# Keep script running
wait

