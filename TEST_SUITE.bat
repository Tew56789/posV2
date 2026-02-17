@echo off
REM สคริปต์ทดสอบระบบ POS (Windows)

cls
echo ========================================
echo   ระบบ POS - ชุดทดสอบอัตโนมัติ
echo ========================================
echo.

echo [ทดสอบ 1] ตรวจสอบ Backend Health...
powershell -Command "try { $resp = Invoke-WebRequest -Uri 'http://localhost:5000/api/health' -ErrorAction Stop; Write-Host 'ผ่าน: Backend พร้อมใช้งาน' -ForegroundColor Green } catch { Write-Host 'ไม่ผ่าน: Backend ไม่ตอบสนอง' -ForegroundColor Red; exit 1 }"
if errorlevel 1 (
  echo กรุณาเปิด backend ก่อนด้วย: cd backend ^&^& npm run dev
  exit /b 1
)

echo [ทดสอบ 2] รัน backend test...
cd backend
call npm test
if errorlevel 1 (
  echo ไม่ผ่าน: backend test
  exit /b 1
)
cd ..

echo.
echo ทดสอบเสร็จสิ้น
