# TradeX Dashboard Smoke Test Script (PowerShell)
# Tests all critical API endpoints and functionality

Write-Host "TradeX Dashboard Smoke Tests" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

$BASE_URL = "http://localhost:3002"
$FAILED_TESTS = 0
$TOTAL_TESTS = 0

# Function to run a test
function Run-Test {
    param(
        [string]$TestName,
        [string]$Url,
        [int]$ExpectedStatus
    )
    
    $script:TOTAL_TESTS++
    
    Write-Host "Testing: $TestName" -ForegroundColor Yellow
    Write-Host "   URL: $Url"
    
    try {
        $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -ErrorAction Stop
        $httpCode = $response.StatusCode
        $body = $response.Content
        
        if ($httpCode -eq $ExpectedStatus) {
            Write-Host "   Status: $httpCode (Expected: $ExpectedStatus)" -ForegroundColor Green
            
            # Check if response is valid JSON
            try {
                $jsonData = $body | ConvertFrom-Json
                $count = if ($jsonData -is [array]) { $jsonData.Count } else { "N/A" }
                Write-Host "   Valid JSON response (Items: $count)" -ForegroundColor Green
            } catch {
                Write-Host "   Response is not valid JSON" -ForegroundColor Yellow
            }
        } else {
            Write-Host "   Status: $httpCode (Expected: $ExpectedStatus)" -ForegroundColor Red
            $script:FAILED_TESTS++
        }
    } catch {
        Write-Host "   Request failed: $($_.Exception.Message)" -ForegroundColor Red
        $script:FAILED_TESTS++
    }
    
    Write-Host ""
}

# Check if server is running
Write-Host "Checking if server is running..." -ForegroundColor Yellow
try {
    $healthResponse = Invoke-WebRequest -Uri "$BASE_URL/health" -UseBasicParsing -ErrorAction Stop
    Write-Host "Server is running" -ForegroundColor Green
} catch {
    Write-Host "Server is not running on $BASE_URL" -ForegroundColor Red
    Write-Host "   Please start the server with: npm start" -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# Test API endpoints
Run-Test "Health Check" "$BASE_URL/health" 200
Run-Test "Holdings API" "$BASE_URL/allHoldings" 200
Run-Test "Orders API" "$BASE_URL/allOrders" 200
Run-Test "Positions API" "$BASE_URL/allPositions" 200

# Test authentication endpoints (should return 400 for missing data)
Run-Test "Register (no data)" "$BASE_URL/auth/register" 400
Run-Test "Login (no data)" "$BASE_URL/auth/login" 400
Run-Test "Forgot Password (no data)" "$BASE_URL/auth/forgot-password" 400

# Test trade endpoints (should return 400 for missing data)
Run-Test "New Order (no data)" "$BASE_URL/newOrder" 400
Run-Test "Sell Stock (no data)" "$BASE_URL/sellStock" 400

Write-Host "Test Results:" -ForegroundColor Cyan
Write-Host "   Total Tests: $TOTAL_TESTS"
Write-Host "   Passed: $($TOTAL_TESTS - $FAILED_TESTS)" -ForegroundColor Green
Write-Host "   Failed: $FAILED_TESTS" -ForegroundColor Red

if ($FAILED_TESTS -eq 0) {
    Write-Host ""
    Write-Host "All tests passed! Dashboard is ready." -ForegroundColor Green
    exit 0
} else {
    Write-Host ""
    Write-Host "Some tests failed. Please check the issues above." -ForegroundColor Red
    exit 1
}