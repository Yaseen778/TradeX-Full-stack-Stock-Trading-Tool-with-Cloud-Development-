#!/bin/bash

# TradeX Dashboard Smoke Test Script
# Tests all critical API endpoints and functionality

echo "🧪 TradeX Dashboard Smoke Tests"
echo "================================"
echo ""

BASE_URL="http://localhost:3002"
FAILED_TESTS=0
TOTAL_TESTS=0

# Function to run a test
run_test() {
    local test_name="$1"
    local url="$2"
    local expected_status="$3"
    
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    echo "🔍 Testing: $test_name"
    echo "   URL: $url"
    
    # Make request and capture response
    response=$(curl -s -w "\n%{http_code}" "$url")
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n -1)
    
    if [ "$http_code" = "$expected_status" ]; then
        echo "   ✅ Status: $http_code (Expected: $expected_status)"
        
        # Check if response is valid JSON and not empty
        if echo "$body" | jq . >/dev/null 2>&1; then
            count=$(echo "$body" | jq length 2>/dev/null || echo "N/A")
            echo "   ✅ Valid JSON response (Items: $count)"
        else
            echo "   ⚠️  Response is not valid JSON"
        fi
    else
        echo "   ❌ Status: $http_code (Expected: $expected_status)"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
    
    echo ""
}

# Check if server is running
echo "🔌 Checking if server is running..."
if curl -s "$BASE_URL/health" >/dev/null 2>&1; then
    echo "✅ Server is running"
else
    echo "❌ Server is not running on $BASE_URL"
    echo "   Please start the server with: npm start"
    exit 1
fi
echo ""

# Test API endpoints
run_test "Health Check" "$BASE_URL/health" "200"
run_test "Holdings API" "$BASE_URL/allHoldings" "200"
run_test "Orders API" "$BASE_URL/allOrders" "200"
run_test "Positions API" "$BASE_URL/allPositions" "200"

# Test authentication endpoints (should return 400 for missing data)
run_test "Register (no data)" "$BASE_URL/auth/register" "400"
run_test "Login (no data)" "$BASE_URL/auth/login" "400"
run_test "Forgot Password (no data)" "$BASE_URL/auth/forgot-password" "400"

# Test trade endpoints (should return 400 for missing data)
run_test "New Order (no data)" "$BASE_URL/newOrder" "400"
run_test "Sell Stock (no data)" "$BASE_URL/sellStock" "400"

echo "📊 Test Results:"
echo "   Total Tests: $TOTAL_TESTS"
echo "   Passed: $((TOTAL_TESTS - FAILED_TESTS))"
echo "   Failed: $FAILED_TESTS"

if [ $FAILED_TESTS -eq 0 ]; then
    echo ""
    echo "🎉 All tests passed! Dashboard is ready."
    exit 0
else
    echo ""
    echo "❌ Some tests failed. Please check the issues above."
    exit 1
fi
