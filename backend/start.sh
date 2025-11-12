#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

PID_FILE=".server.pid"

echo -e "${GREEN}Starting NestJS Backend...${NC}"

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

# Check if .env exists
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}.env file not found. Creating from .env.example...${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${GREEN}.env file created. Please update it with your settings.${NC}"
    else
        echo -e "${RED}Error: .env.example not found${NC}"
        exit 1
    fi
fi

# Generate Prisma Client
echo -e "${GREEN}Generating Prisma Client...${NC}"
npx prisma generate

# Run migrations (optional, uncomment if you want automatic migrations)
# echo -e "${GREEN}Running database migrations...${NC}"
# npx prisma migrate dev

# Start the server in development mode
echo -e "${GREEN}Starting development server...${NC}"
npm run start:dev &

# Save the PID
echo $! > $PID_FILE

echo -e "${GREEN}✓ Backend server started successfully!${NC}"
echo -e "${GREEN}  PID: $(cat $PID_FILE)${NC}"
echo -e "${GREEN}  URL: http://localhost:3000${NC}"
echo -e "${GREEN}  Logs: tail -f nohup.out${NC}"
echo -e ""
echo -e "${YELLOW}To stop the server, run: ./stop.sh${NC}"
