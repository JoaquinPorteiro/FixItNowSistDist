#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Stopping Full Stack Application${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Stop Frontend
echo -e "${YELLOW}[1/2] Stopping Frontend...${NC}"
cd frontend
./stop.sh
cd ..

echo ""

# Stop Backend
echo -e "${YELLOW}[2/2] Stopping Backend...${NC}"
cd backend
./stop.sh
cd ..

echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}✓ All services stopped successfully!${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
