#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

PID_FILE=".server.pid"

echo -e "${YELLOW}Stopping Next.js Frontend...${NC}"

# Check if PID file exists
if [ ! -f "$PID_FILE" ]; then
    echo -e "${RED}Server is not running (PID file not found)${NC}"

    # Try to find and kill any running Next.js processes on port 3001
    NEXT_PIDS=$(lsof -ti:3001 2>/dev/null)
    if [ ! -z "$NEXT_PIDS" ]; then
        echo -e "${YELLOW}Found processes running on port 3001: $NEXT_PIDS${NC}"
        echo -e "${YELLOW}Attempting to stop them...${NC}"
        kill $NEXT_PIDS 2>/dev/null
        sleep 2

        # Force kill if still running
        NEXT_PIDS=$(lsof -ti:3001 2>/dev/null)
        if [ ! -z "$NEXT_PIDS" ]; then
            echo -e "${YELLOW}Force stopping processes...${NC}"
            kill -9 $NEXT_PIDS 2>/dev/null
        fi
        echo -e "${GREEN}✓ Processes stopped${NC}"
    fi
    exit 0
fi

# Read PID from file
PID=$(cat $PID_FILE)

# Check if process is running
if ! ps -p $PID > /dev/null 2>&1; then
    echo -e "${YELLOW}Process with PID $PID is not running${NC}"
    rm $PID_FILE
    exit 0
fi

# Kill the process
echo -e "${YELLOW}Stopping server with PID $PID...${NC}"
kill $PID 2>/dev/null

# Wait a moment and check if it stopped
sleep 2

if ps -p $PID > /dev/null 2>&1; then
    echo -e "${YELLOW}Process still running, force killing...${NC}"
    kill -9 $PID 2>/dev/null
fi

# Remove PID file
rm $PID_FILE

echo -e "${GREEN}✓ Frontend server stopped successfully${NC}"
