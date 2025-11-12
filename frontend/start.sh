#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

PID_FILE=".server.pid"

echo -e "${GREEN}Starting Next.js Frontend...${NC}"

# Check if server is already running
if [ -f "$PID_FILE" ]; then
    PID=$(cat $PID_FILE)
    if ps -p $PID > /dev/null 2>&1; then
        echo -e "${YELLOW}Server is already running with PID $PID${NC}"
        echo -e "${YELLOW}Use ./stop.sh to stop it first${NC}"
        exit 1
    else
        echo -e "${YELLOW}Removing stale PID file${NC}"
        rm $PID_FILE
    fi
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}node_modules not found. Installing dependencies...${NC}"
    npm install
fi

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}.env.local file not found. Creating from .env.local.example...${NC}"
    if [ -f ".env.local.example" ]; then
        cp .env.local.example .env.local
        echo -e "${GREEN}.env.local file created.${NC}"
    else
        echo -e "${YELLOW}Warning: .env.local.example not found. Continuing without env file...${NC}"
    fi
fi

# Start the server in development mode
echo -e "${GREEN}Starting development server...${NC}"
npm run dev &

# Save the PID
echo $! > $PID_FILE

# Wait a moment for the server to start
sleep 2

echo -e "${GREEN}✓ Frontend server started successfully!${NC}"
echo -e "${GREEN}  PID: $(cat $PID_FILE)${NC}"
echo -e "${GREEN}  URL: http://localhost:3001${NC}"
echo -e ""
echo -e "${YELLOW}To stop the server, run: ./stop.sh${NC}"
