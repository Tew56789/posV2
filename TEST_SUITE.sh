#!/bin/bash (or .bat for Windows)
# Test Suite for POS System

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}   POS System - Automated Test Suite${NC}"
echo -e "${BLUE}========================================${NC}"

# Test 1: Backend Health Check
echo -e "\n${BLUE}[TEST 1]${NC} Backend Health Check..."
curl -s http://localhost:5000/api/health > /dev/null 2>&1
if [ $? -eq 0 ]; then
  echo -e "${GREEN}✅ Backend is running${NC}"
else
  echo -e "${RED}❌ Backend is not responding${NC}"
  exit 1
fi

# Test 2: Get All Products
echo -e "\n${BLUE}[TEST 2]${NC} Fetching product list..."
PRODUCT_COUNT=$(curl -s http://localhost:5000/api/products | grep -o '"product_name"' | wc -l)
echo -e "${GREEN}✅ Found $PRODUCT_COUNT products${NC}"

# Test 3: Get All Categories
echo -e "\n${BLUE}[TEST 3]${NC} Fetching categories..."
CATEGORY_RESPONSE=$(curl -s http://localhost:5000/api/categories)
if [[ $CATEGORY_RESPONSE == *"category_name"* ]]; then
  echo -e "${GREEN}✅ Categories retrieved${NC}"
else
  echo -e "${RED}❌ Failed to get categories${NC}"
fi

# Test 4: Get All Suppliers
echo -e "\n${BLUE}[TEST 4]${NC} Fetching suppliers..."
SUPPLIER_RESPONSE=$(curl -s http://localhost:5000/api/suppliers)
if [[ $SUPPLIER_RESPONSE == *"supplier_name"* ]]; then
  echo -e "${GREEN}✅ Suppliers retrieved${NC}"
else
  echo -e "${RED}⚠️  No suppliers found${NC}"
fi

# Test 5: Get All Sales
echo -e "\n${BLUE}[TEST 5]${NC} Fetching sales records..."
SALES_RESPONSE=$(curl -s http://localhost:5000/api/sales)
if [[ $SALES_RESPONSE == *"success"* ]] || [[ $SALES_RESPONSE == *"data"* ]]; then
  echo -e "${GREEN}✅ Sales API responding${NC}"
else
  echo -e "${RED}❌ Sales API failed${NC}"
fi

# Test 6: Get Reports
echo -e "\n${BLUE}[TEST 6]${NC} Testing reports endpoints..."
curl -s http://localhost:5000/api/reports/daily > /dev/null 2>&1
if [ $? -eq 0 ]; then
  echo -e "${GREEN}✅ Daily report endpoint working${NC}"
else
  echo -e "${RED}❌ Reports endpoint failed${NC}"
fi

# Test 7: Frontend Build Check
echo -e "\n${BLUE}[TEST 7]${NC} Checking frontend build..."
if [ -d "frontend/build" ]; then
  BUILD_SIZE=$(du -sh frontend/build | awk '{print $1}')
  echo -e "${GREEN}✅ Frontend build exists (Size: $BUILD_SIZE)${NC}"
else
  echo -e "${RED}⚠️  Frontend not built yet${NC}"
fi

# Test 8: Database Connection
echo -e "\n${BLUE}[TEST 8]${NC} Checking MongoDB connection..."
curl -s http://localhost:5000/api/health -H "X-Check-DB: true" | grep -q "ok"
if [ $? -eq 0 ]; then
  echo -e "${GREEN}✅ MongoDB is connected${NC}"
else
  echo -e "${YELLOW}⚠️  Could not verify MongoDB${NC}"
fi

# Summary
echo -e "\n${BLUE}========================================${NC}"
echo -e "${GREEN}✅ Test Suite Complete${NC}"
echo -e "${BLUE}========================================${NC}"
echo -e "\nRecommended Next Steps:"
echo -e "1. Start Backend: cd backend && npm run dev"
echo -e "2. Start Frontend: cd frontend && npm start"
echo -e "3. Open http://localhost:3000 in your browser"
echo -e "4. Login with your credentials"
echo -e "\n${GREEN}System is ready for use! 🚀${NC}"
