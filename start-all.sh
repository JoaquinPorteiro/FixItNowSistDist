#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Starting Full Stack Application${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Start Backend
echo -e "${GREEN}[1/2] Starting Backend...${NC}"
cd backend
./start.sh
BACKEND_STATUS=$?
cd ..

if [ $BACKEND_STATUS -ne 0 ]; then
    echo -e "${RED}Failed to start backend${NC}"
    exit 1
fi

echo ""

# Wait a moment for backend to initialize
sleep 3

# Start Frontend
echo -e "${GREEN}[2/2] Starting Frontend...${NC}"
cd frontend
./start.sh
FRONTEND_STATUS=$?
cd ..

if [ $FRONTEND_STATUS -ne 0 ]; then
    echo -e "${RED}Failed to start frontend${NC}"
    echo -e "${YELLOW}Stopping backend...${NC}"
    cd backend
    ./stop.sh
    cd ..
    exit 1
fi

echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}✓ All services started successfully!${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo -e "${GREEN}  Backend:  ${NC}http://localhost:3000"
echo -e "${GREEN}  Frontend: ${NC}http://localhost:3001"
echo ""
echo -e "${YELLOW}To stop all services, run: ./stop-all.sh${NC}"
echo ""
