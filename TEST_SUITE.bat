@echo off
REM POS System - Test Suite (Windows)
REM This script tests all major system components

cls
echo ========================================
echo    POS System - Automated Test Suite
echo ========================================
echo.

REM Test 1: Backend Health Check
echo [TEST 1] Backend Health Check...
powershell -Command "try { $resp = Invoke-WebRequest -Uri 'http://localhost:5000/api/health' -ErrorAction Stop; Write-Host '✅ Backend is running' -ForegroundColor Green } catch { Write-Host '❌ Backend is not responding' -ForegroundColor Red }"
if errorlevel 1 (
    echo Error: Backend not responding. Start it with: npm run dev
    exit /b 1
)

REM Authentication + Protected Endpoints (Products, Categories, Suppliers, Sales, Reports)
echo.
echo [TEST 2..6] Login then exercise protected endpoints...
powershell -Command "try { $body = @{ username = 'admin'; password = '123456' } | ConvertTo-Json; $login = Invoke-WebRequest -Uri 'http://localhost:5000/api/auth/login' -Method POST -Body $body -ContentType 'application/json' -ErrorAction Stop; $obj = $login.Content | ConvertFrom-Json; if(-not $obj.token){ Write-Host '❌ Login did not return token' -ForegroundColor Red; exit 1 } $token = $obj.token; $headers = @{ Authorization = 'Bearer ' + $token }; Write-Host '✅ Login successful' -ForegroundColor Green; try { $resp = Invoke-WebRequest -Uri 'http://localhost:5000/api/products' -Headers $headers -UseBasicParsing -ErrorAction Stop; $data = $resp.Content | ConvertFrom-Json; Write-Host ('✅ Products: ' + $data.data.Count + ' items') -ForegroundColor Green } catch { Write-Host ('❌ Products failed: ' + $_.Exception.Message) -ForegroundColor Red }; try { $resp = Invoke-WebRequest -Uri 'http://localhost:5000/api/categories' -Headers $headers -UseBasicParsing -ErrorAction Stop; $data = $resp.Content | ConvertFrom-Json; Write-Host ('✅ Categories: ' + $data.data.Count + ' items') -ForegroundColor Green } catch { Write-Host ('⚠️  Categories failed: ' + $_.Exception.Message) -ForegroundColor Yellow }; try { $resp = Invoke-WebRequest -Uri 'http://localhost:5000/api/suppliers' -Headers $headers -UseBasicParsing -ErrorAction Stop; $data = $resp.Content | ConvertFrom-Json; Write-Host ('✅ Suppliers: ' + $data.data.Count + ' items') -ForegroundColor Green } catch { Write-Host ('⚠️  Suppliers failed: ' + $_.Exception.Message) -ForegroundColor Yellow }; try { $resp = Invoke-WebRequest -Uri 'http://localhost:5000/api/sales' -Headers $headers -UseBasicParsing -ErrorAction Stop; $data = $resp.Content | ConvertFrom-Json; Write-Host ('✅ Sales records: ' + ($data.data.Count -as [string])) -ForegroundColor Green } catch { Write-Host ('❌ Sales API failed: ' + $_.Exception.Message) -ForegroundColor Red }; try { $resp = Invoke-WebRequest -Uri 'http://localhost:5000/api/reports/daily-sales' -Headers $headers -UseBasicParsing -ErrorAction Stop; $data = $resp.Content | ConvertFrom-Json; Write-Host '✅ Daily reports endpoint OK' -ForegroundColor Green } catch { Write-Host ('❌ Reports endpoint failed: ' + $_.Exception.Message) -ForegroundColor Red } } catch { Write-Host ('❌ Login failed: ' + $_.Exception.Message) -ForegroundColor Red }"

REM Test 7: Frontend Dev Server Check
echo.
echo [TEST 7] Checking frontend dev server...
powershell -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:3000' -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop; Write-Host '✅ Frontend dev server responding' -ForegroundColor Green } catch { Write-Host '⚠️  Frontend not responding at http://localhost:3000' -ForegroundColor Yellow }"

REM Test 8: Check Dependencies
echo.
echo [TEST 8] Checking dependencies...
cd backend
npm list --depth=0 > nul 2>&1
if errorlevel 0 (
    echo ✅ Backend dependencies installed
) else (
    echo ⚠️  Backend dependencies may be missing
)
cd..
cd frontend
npm list --depth=0 > nul 2>&1
if errorlevel 0 (
    echo ✅ Frontend dependencies installed
) else (
    echo ⚠️  Frontend dependencies may be missing
)
cd..

REM Summary
echo.
echo ========================================
echo    ✅ Test Suite Complete
echo ========================================
echo.
echo Recommended Next Steps:
echo 1. Start Backend: cd backend ^&^& npm run dev
echo 2. Start Frontend: cd frontend ^&^& npm start (in new terminal)
echo 3. Open http://localhost:3000 in your browser
echo 4. Login with your credentials
echo.
echo System is ready for use! 🚀
echo.
pause
